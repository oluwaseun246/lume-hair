<!--
	Landing page for the "reset your password" email. Supabase signs the shopper in from the link
	(PASSWORD_RECOVERY), then they choose a new password here.
-->
<script lang="ts">
	import { site } from '#lib/site.ts';
	import { goto } from '$app/navigation';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import Button from '#lib/components/Button.svelte';
	import { account } from '#lib/account.svelte.ts';
	import { ui } from '#lib/ui.svelte.ts';

	let password = $state('');
	let confirm = $state('');
	let error = $state('');
	let busy = $state(false);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (password.length < 8) error = 'Use at least 8 characters.';
		else if (password !== confirm) error = 'The two passwords don’t match.';
		else error = '';
		if (error) return;

		busy = true;
		const result = await account.updatePassword(password);
		busy = false;
		if (result.error) {
			error = result.error;
			return;
		}
		goto('/account');
	}
</script>

<svelte:head>
	<title>Choose a New Password — {site.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Header solid />

<main class="reset-page">
	<div class="card">
		{#if !account.ready}
			<p class="muted">Checking your link…</p>
		{:else if account.user}
			<h1>Choose a new password</h1>
			<p class="muted">For <strong>{account.user.email}</strong></p>
			<form novalidate onsubmit={submit} oninput={() => (error = '')}>
				<div class="field">
					<label for="rp-password">New password</label>
					<input id="rp-password" type="password" autocomplete="new-password" bind:value={password} aria-describedby="rp-hint" />
					<p class="hint" id="rp-hint">At least 8 characters.</p>
				</div>
				<div class="field">
					<label for="rp-confirm">Confirm new password</label>
					<input id="rp-confirm" type="password" autocomplete="new-password" bind:value={confirm} />
				</div>
				{#if error}<p class="error" role="alert">{error}</p>{/if}
				<Button type="submit" size="lg" disabled={busy}>{busy ? 'Saving…' : 'Save Password'}</Button>
			</form>
		{:else}
			<h1>This link has expired</h1>
			<p class="muted">Password reset links work once and expire after an hour. Request a new one and use the latest email.</p>
			<Button size="lg" onclick={() => ui.openAuth('forgot')}>Send a New Link</Button>
		{/if}
	</div>
</main>

<Footer />

<style>
	.reset-page {
		display: grid;
		place-items: center;
		min-height: 75vh;
		padding: calc(68px + clamp(48px, 8vw, 96px)) var(--section-x) clamp(48px, 8vw, 96px);
		background: var(--paper);
		color: var(--text-dark);
	}

	.card {
		display: grid;
		gap: 12px;
		width: min(460px, 100%);
		padding: clamp(28px, 4vw, 44px);
		border-radius: 20px;
		background: var(--white);
		box-shadow: 0 12px 40px -20px rgba(12, 8, 20, 0.25);
	}

	h1 {
		margin: 0;
		font-family: var(--font-ui);
		font-size: clamp(26px, 2.4vw, 32px);
		font-weight: 500;
		letter-spacing: -0.02em;
	}

	.muted {
		margin: 0;
		font-size: 16px;
		color: var(--text-muted);
	}

	.muted strong {
		color: var(--text-dark);
		font-weight: 500;
	}

	form {
		display: grid;
		gap: 18px;
		margin-top: 12px;
	}

	.card :global(.btn) {
		justify-self: stretch;
	}

	.field {
		display: grid;
		gap: 8px;
	}

	label {
		font-family: var(--font-ui);
		font-size: 14px;
		font-weight: 500;
	}

	input {
		width: 100%;
		padding: 13px 16px;
		border: 1px solid #dcd8d3;
		border-radius: 10px;
		background: var(--white);
		font-family: var(--font-ui);
		font-size: 16px;
		color: var(--text-dark);
	}

	input:focus {
		outline: none;
		border-color: var(--ink);
		box-shadow: 0 0 0 3px rgba(17, 16, 19, 0.08);
	}

	.hint,
	.error {
		margin: 0;
		font-size: 14px;
		color: var(--text-muted);
	}

	.error {
		color: #c4432a;
	}
</style>
