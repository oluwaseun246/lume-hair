<!--
	Sign in / create account / forgot password modal. Mounted once in the root layout; open with ui.openAuth().
	Real accounts when Supabase is configured; demo accounts in this browser otherwise (see #lib/account.svelte.ts).
-->
<script lang="ts">
	import { site } from '#lib/site.ts';
	import { tick } from 'svelte';
	import heroBg from '#lib/assets/hero_bg.webp';
	import Button from './Button.svelte';
	import { account, authEnabled } from '#lib/account.svelte.ts';
	import { ui } from '#lib/ui.svelte.ts';

	let dialog = $state<HTMLDialogElement>();
	let name = $state('');
	let email = $state('');
	let password = $state('');
	let errors = $state<Record<string, string>>({});
	let formError = $state('');
	let busy = $state(false);
	let googleBusy = $state(false);
	/** After sign-up (email to confirm) or a reset request (link sent): which email went where. */
	let sent = $state<null | { kind: 'confirm' | 'reset'; email: string }>(null);
	let resendNote = $state('');

	const mode = $derived(ui.authMode);

	$effect(() => {
		if (!dialog) return;
		if (ui.authOpen && !dialog.open) {
			errors = {};
			formError = ui.authNotice;
			password = '';
			sent = null;
			resendNote = '';
			dialog.showModal();
			focusFirst();
		} else if (!ui.authOpen && dialog.open) {
			dialog.close();
		}
	});

	async function focusFirst() {
		await tick();
		document.getElementById(mode === 'register' ? 'auth-name' : 'auth-email')?.focus();
	}

	function switchMode(next: typeof mode) {
		ui.authMode = next;
		errors = {};
		formError = '';
		sent = null;
		focusFirst();
	}

	async function continueWithGoogle() {
		formError = '';
		googleBusy = true;
		const { error } = await account.signInWithGoogle();
		// On success the browser is already leaving for Google; keep the busy state.
		if (error) {
			formError = error;
			googleBusy = false;
		}
	}

	const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (busy) return;
		const errs: Record<string, string> = {};
		if (mode === 'register' && !name.trim()) errs.name = 'Please enter your name.';
		if (!emailOk(email)) errs.email = 'Please enter a valid email address.';
		if (mode === 'register' && password.length < 8) errs.password = 'Use at least 8 characters.';
		if (mode === 'signin' && !password) errs.password = 'Please enter your password.';
		errors = errs;
		formError = '';
		if (Object.keys(errs).length) {
			document.getElementById(`auth-${Object.keys(errs)[0]}`)?.focus();
			return;
		}

		busy = true;
		const result =
			mode === 'register'
				? await account.register(name, email, password)
				: mode === 'forgot'
					? await account.sendPasswordReset(email)
					: await account.signIn(email, password);
		busy = false;

		if (result.error) {
			formError = result.error;
			// Demo mode, unknown email: offer to create an account, keeping what they typed.
			if (mode === 'signin' && result.error.startsWith('No account')) ui.authMode = 'register';
			return;
		}
		password = '';
		if (mode === 'forgot') sent = { kind: 'reset', email: email.trim() };
		else if (result.needsConfirmation) sent = { kind: 'confirm', email: email.trim() };
		else ui.authOpen = false;
	}

	async function resend() {
		if (!sent) return;
		resendNote = 'Sending…';
		const { error } =
			sent.kind === 'confirm' ? await account.resendConfirmation(sent.email) : await account.sendPasswordReset(sent.email);
		resendNote = error ?? 'Sent again. It can take a minute to arrive.';
	}

	/** Clear a field's error as soon as the shopper edits it. */
	function clearError(e: Event) {
		const id = (e.target as HTMLElement).id;
		if (id.startsWith('auth-')) {
			const key = id.slice(5);
			if (errors[key]) errors = { ...errors, [key]: '' };
		}
	}

	const titles = {
		signin: ['Welcome back', 'Sign in to see your orders, wishlist and saved details.'],
		register: ['Create your account', 'Track orders, save favourites and get early access.'],
		forgot: ['Reset your password', 'Enter the email you signed up with and we’ll send you a link to choose a new password.']
	} as const;
</script>

<dialog
	class="auth"
	bind:this={dialog}
	aria-labelledby="auth-title"
	onclose={() => (ui.authOpen = false)}
	onclick={(e) => e.target === dialog && (ui.authOpen = false)}
>
	<div class="visual" style:--auth-bg="url({heroBg})" aria-hidden="true">
		<div class="visual-copy">
			<p class="visual-title">Your hair, your way.</p>
			<ul>
				<li>Track orders and returns</li>
				<li>Save favourites to your wishlist</li>
				<li>Faster checkout</li>
				<li>Early access to new collections</li>
			</ul>
		</div>
	</div>

	<div class="body">
		<button class="close" aria-label="Close" onclick={() => (ui.authOpen = false)}>
			<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
				<path d="M3 3l10 10M13 3 3 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
			</svg>
		</button>

		{#if sent}
			<div class="sent" role="status">
				<span class="sent-icon" aria-hidden="true">
					<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
						<rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" />
					</svg>
				</span>
				<h2 id="auth-title">Check your email</h2>
				<p class="lead">
					{#if sent.kind === 'confirm'}
						We sent a confirmation link to <strong>{sent.email}</strong>. Open it to activate your account and you’ll be signed in.
					{:else}
						If an account exists for <strong>{sent.email}</strong>, we’ve sent a link to choose a new password.
					{/if}
				</p>
				<p class="small">Nothing there after a few minutes? Check your spam folder, or <button class="text-link" onclick={resend}>send it again</button>.</p>
				{#if resendNote}<p class="small">{resendNote}</p>{/if}
				<Button size="lg" onclick={() => switchMode('signin')}>Back to Sign In</Button>
			</div>
		{:else}
			{#if mode !== 'forgot'}
				<div class="tabs" role="tablist" aria-label="Account">
					<button role="tab" aria-selected={mode === 'signin'} onclick={() => switchMode('signin')}>Sign In</button>
					<button role="tab" aria-selected={mode === 'register'} onclick={() => switchMode('register')}>Create Account</button>
				</div>
			{/if}

			<h2 id="auth-title">{titles[mode][0]}</h2>
			<p class="lead">{titles[mode][1]}</p>

			{#if !authEnabled && import.meta.env.DEV && mode !== 'forgot'}
				<p class="demo-note">Demo mode: accounts are saved in this browser only. Add the Supabase keys to turn on real accounts.</p>
			{/if}

			{#if formError}
				<p class="form-error" role="alert">{formError}</p>
			{/if}

			{#if mode !== 'forgot'}
				<button class="google" onclick={continueWithGoogle} disabled={googleBusy} aria-busy={googleBusy}>
					<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
						<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
						<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
						<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
						<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
					</svg>
					{googleBusy ? 'Connecting to Google…' : 'Continue with Google'}
				</button>

				<p class="divider"><span>or {mode === 'signin' ? 'sign in' : 'sign up'} with email</span></p>
			{/if}

			<form novalidate onsubmit={submit} oninput={clearError}>
				{#if mode === 'register'}
					<div class="field" class:invalid={errors.name}>
						<label for="auth-name">Full name</label>
						<input id="auth-name" autocomplete="name" bind:value={name} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'e-name' : undefined} />
						{#if errors.name}<p class="error" id="e-name">{errors.name}</p>{/if}
					</div>
				{/if}

				<div class="field" class:invalid={errors.email}>
					<label for="auth-email">Email</label>
					<input id="auth-email" type="email" autocomplete="email" bind:value={email} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'e-email' : undefined} />
					{#if errors.email}<p class="error" id="e-email">{errors.email}</p>{/if}
				</div>

				{#if mode !== 'forgot'}
					<div class="field" class:invalid={errors.password}>
						<div class="label-row">
							<label for="auth-password">Password</label>
							{#if mode === 'signin' && authEnabled}
								<button type="button" class="text-link" onclick={() => switchMode('forgot')}>Forgot password?</button>
							{/if}
						</div>
						<input
							id="auth-password"
							type="password"
							autocomplete={mode === 'signin' ? 'current-password' : 'new-password'}
							bind:value={password}
							aria-invalid={!!errors.password}
							aria-describedby={errors.password ? 'e-password' : mode === 'register' ? 'pw-hint' : undefined}
						/>
						{#if errors.password}
							<p class="error" id="e-password">{errors.password}</p>
						{:else if mode === 'register'}
							<p class="hint" id="pw-hint">At least 8 characters.</p>
						{/if}
					</div>
				{/if}

				<Button type="submit" size="lg" disabled={busy}>
					{busy
						? 'Please wait…'
						: mode === 'signin'
							? 'Sign In'
							: mode === 'register'
								? 'Create Account'
								: 'Send Reset Link'}
				</Button>
			</form>

			<p class="switch">
				{#if mode === 'signin'}
					New to {site.shortName}? <button onclick={() => switchMode('register')}>Create an account</button>
				{:else if mode === 'register'}
					Already have an account? <button onclick={() => switchMode('signin')}>Sign in</button>
				{:else}
					Remembered it? <button onclick={() => switchMode('signin')}>Back to sign in</button>
				{/if}
			</p>
		{/if}
	</div>
</dialog>

<style>
	.auth {
		width: min(920px, calc(100vw - 32px));
		max-width: none;
		max-height: calc(100dvh - 32px);
		padding: 0;
		border: 0;
		border-radius: 20px;
		background: var(--paper);
		color: var(--text-dark);
		font-family: var(--font);
		/* Clips the photo panel to the rounded corners. */
		overflow: hidden;
		box-shadow: 0 24px 64px -16px rgba(12, 8, 20, 0.45);
	}

	.auth[open] {
		display: grid;
		grid-template-columns: 0.9fr 1fr;
		animation: pop 0.35s var(--ease-out);
	}

	.auth::backdrop {
		background: rgba(12, 8, 20, 0.55);
		backdrop-filter: blur(3px);
	}

	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(16px) scale(0.98);
		}
	}

	/* ---------- Visual ---------- */

	.visual {
		position: relative;
		display: flex;
		align-items: flex-end;
		min-height: 100%;
		padding: 36px;
		border-radius: 20px 0 0 20px;
		background: var(--plum) var(--auth-bg) 40% 30% / cover;
		color: var(--white);
		isolation: isolate;
	}

	.visual::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: linear-gradient(to top, rgba(20, 12, 34, 0.88), rgba(20, 12, 34, 0.1) 60%);
	}

	.visual-title {
		margin: 0 0 16px;
		font-size: clamp(28px, 2.6vw, 38px);
		font-weight: 500;
		line-height: 1.1;
		letter-spacing: -0.02em;
	}

	.visual-copy ul {
		display: grid;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 16px;
		font-weight: 300;
	}

	.visual-copy li {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.visual-copy li::before {
		content: '';
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--lime);
	}

	/* ---------- Form ---------- */

	.body {
		position: relative;
		overflow-y: auto;
		padding: clamp(24px, 3vw, 40px);
	}

	.close {
		position: absolute;
		top: 16px;
		right: 16px;
		display: grid;
		place-items: center;
		width: 38px;
		height: 38px;
		border-radius: 50%;
		color: var(--text-dark);
	}

	.close:hover {
		background: #f3f1ee;
	}

	.tabs {
		display: inline-flex;
		padding: 4px;
		border-radius: 999px;
		background: #f3f1ee;
	}

	.tabs button {
		padding: 7px 16px;
		border-radius: 999px;
		font-family: var(--font-ui);
		font-size: 14px;
		color: var(--text-muted);
		transition:
			background 0.2s,
			color 0.2s;
	}

	.tabs [aria-selected='true'] {
		background: var(--ink);
		color: var(--lime);
	}

	h2 {
		margin: 18px 0 0;
		font-family: var(--font-ui);
		font-size: clamp(24px, 2vw, 28px);
		font-weight: 500;
		letter-spacing: -0.02em;
	}

	.lead {
		margin: 6px 0 0;
		font-size: 15px;
		color: var(--text-muted);
	}

	.form-error {
		margin: 16px 0 0;
		padding: 12px 16px;
		border-radius: 10px;
		background: #fbe7e1;
		font-size: 15px;
		color: #9b3420;
	}

	/* Google's light-theme button: white, grey border, standard "G" mark. */
	.google {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
		width: 100%;
		height: 46px;
		margin-top: 20px;
		border: 1px solid #dadce0;
		border-radius: 12px;
		background: var(--white);
		font-family: var(--font-ui);
		font-size: 16px;
		font-weight: 500;
		color: #1f1f1f;
		transition:
			background 0.2s,
			border-color 0.2s;
	}

	.google:hover:not(:disabled) {
		background: #f8f9fa;
		border-color: #c6c9cc;
	}

	.google:disabled {
		cursor: progress;
		opacity: 0.7;
	}

	.divider {
		display: flex;
		align-items: center;
		gap: 14px;
		margin: 16px 0 0;
		font-size: 13px;
		color: var(--text-muted);
	}

	.divider::before,
	.divider::after {
		content: '';
		flex: 1;
		height: 1px;
		background: #ece9e5;
	}

	form {
		display: grid;
		gap: 14px;
		margin-top: 14px;
	}

	form :global(.btn) {
		justify-self: stretch;
		height: 46px;
		margin-top: 4px;
	}

	.field {
		display: grid;
		gap: 6px;
	}

	label {
		font-family: var(--font-ui);
		font-size: 14px;
		font-weight: 500;
	}

	input {
		width: 100%;
		padding: 11px 14px;
		border: 1px solid #dcd8d3;
		border-radius: 10px;
		background: var(--white);
		font-family: var(--font-ui);
		font-size: 16px;
		color: var(--text-dark);
		transition:
			border-color 0.2s,
			box-shadow 0.2s;
	}

	input:focus {
		outline: none;
		border-color: var(--ink);
		box-shadow: 0 0 0 3px rgba(17, 16, 19, 0.08);
	}

	.invalid input {
		border-color: var(--accent);
	}

	.error {
		margin: 0;
		font-size: 14px;
		color: #c4432a;
	}

	.hint {
		margin: 0;
		font-size: 13px;
		color: var(--text-muted);
	}

	.label-row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
	}

	.text-link {
		font-family: var(--font-ui);
		font-size: 14px;
		color: var(--text-dark);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.demo-note {
		margin: 16px 0 0;
		padding: 10px 14px;
		border-radius: 10px;
		background: #f3f1ee;
		font-size: 14px;
		color: var(--text-muted);
	}

	.sent {
		display: grid;
		gap: 4px;
		padding-top: 24px;
	}

	.sent h2 {
		margin-top: 12px;
	}

	.sent-icon {
		display: grid;
		place-items: center;
		width: 56px;
		height: 56px;
		border-radius: 50%;
		background: var(--lime);
		color: var(--ink);
	}

	.sent .lead strong {
		color: var(--text-dark);
		font-weight: 500;
	}

	.small {
		margin: 12px 0 0;
		font-size: 14px;
		color: var(--text-muted);
	}

	.small .text-link {
		font-size: inherit;
	}

	.sent :global(.btn) {
		margin-top: 20px;
		justify-self: stretch;
	}

	.switch {
		margin: 16px 0 0;
		font-size: 14px;
		color: var(--text-muted);
		text-align: center;
	}

	.switch button {
		color: var(--text-dark);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	@media (prefers-reduced-motion: reduce) {
		.auth[open] {
			animation: none;
		}
	}

	/* Phones: full-screen sheet, form only. */
	@media (max-width: 720px) {
		.auth {
			width: 100vw;
			height: 100dvh;
			max-height: none;
			border-radius: 0;
		}

		.auth[open] {
			grid-template-columns: 1fr;
		}

		.visual {
			display: none;
		}

		.body {
			padding: 64px 20px 32px;
		}
	}
</style>
