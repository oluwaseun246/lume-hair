<!--
	Store admin shell: side menu + access checks. Only admins listed in the `admins` table
	(supabase/setup.sql) get in; everyone else sees why not and what to do.
-->
<script lang="ts">
	import { page } from '$app/state';
	import logo from '#lib/assets/Logo.svg';
	import setupSql from '../../../supabase/setup.sql?raw';
	import { PUBLIC_SUPABASE_URL } from '$app/env/public';
	import { account } from '#lib/account.svelte.ts';
	import { admin } from '#lib/admin.svelte.ts';
	import { site } from '#lib/site.ts';
	import type { LayoutProps } from './$types';
	import './admin.css';

	let { children }: LayoutProps = $props();

	$effect(() => {
		if (account.ready) admin.check(account.user?.email ?? null);
	});

	const nav = [
		{ href: '/admin', label: 'Dashboard', icon: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' },
		{ href: '/admin/orders', label: 'Orders', icon: 'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0' },
		{ href: '/admin/products', label: 'Products', icon: 'M20 7 12 3 4 7m16 0v10l-8 4m8-14-8 4m0 10L4 17V7m8 14V11M4 7l8 4' },
		{ href: '/admin/customers', label: 'Customers', icon: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75' },
		{ href: '/admin/reports', label: 'Reports', icon: 'M3 3v18h18M7 16v-4M12 16V8M17 16v-7' },
		{ href: '/admin/homepage', label: 'Homepage', icon: 'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 9h18M9 21V9' },
		{ href: '/admin/pages', label: 'Pages', icon: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5' },
		{ href: '/admin/journal', label: 'Journal', icon: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z' },
		{ href: '/admin/settings', label: 'Settings', icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z' }
	];

	const current = (href: string) =>
		href === '/admin' ? page.url.pathname === '/admin' : page.url.pathname.startsWith(href);

	// ---------- Sign in (right on the page, no pop-up) ----------

	let email = $state('');
	let password = $state('');
	let signInError = $state('');
	let signInNote = $state('');
	let busy = $state<'' | 'google' | 'email' | 'reset'>('');

	async function google() {
		signInError = '';
		busy = 'google';
		const r = await account.signInWithGoogle();
		if (r.error) {
			signInError = r.error;
			busy = '';
		}
		// On success the browser goes to Google and comes back here.
	}

	async function signIn(e: SubmitEvent) {
		e.preventDefault();
		signInError = signInNote = '';
		if (!email.trim() || !password) {
			signInError = 'Enter your email and password.';
			return;
		}
		busy = 'email';
		const r = await account.signIn(email, password);
		busy = '';
		if (r.error) signInError = r.error;
	}

	async function reset() {
		signInError = signInNote = '';
		if (!email.trim()) {
			signInError = 'Enter your email first, then click “Forgot password?”.';
			return;
		}
		busy = 'reset';
		const r = await account.sendPasswordReset(email);
		busy = '';
		if (r.error) signInError = r.error;
		else signInNote = `If ${email.trim()} has an account, a reset link is on its way.`;
	}

	// ---------- Setup help ----------

	const projectRef = PUBLIC_SUPABASE_URL?.match(/^https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1];
	const sqlEditor = projectRef ? `https://supabase.com/dashboard/project/${projectRef}/sql/new` : 'https://supabase.com/dashboard';
	const addAdminSql = $derived(`insert into public.admins (email) values ('${(account.user?.email ?? 'you@example.com').toLowerCase()}');`);

	let copied = $state('');
	async function copy(text: string, what: string) {
		await navigator.clipboard.writeText(text);
		copied = what;
		setTimeout(() => (copied = ''), 2000);
	}
</script>

<svelte:head>
	<title>Admin — {site.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#if !account.ready || admin.status === 'checking'}
	<main class="gate"><p class="muted">Loading your store…</p></main>
{:else if !account.user}
	<main class="gate">
		<div class="card">
			<img class="gate-logo" src={logo} alt={site.name} width="120" height="40" />
			<h1>Store admin</h1>
			<p>Sign in to manage products, orders and store settings.</p>

			<button class="google" onclick={google} disabled={!!busy}>
				<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
					<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
					<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
					<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
					<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
				</svg>
				{busy === 'google' ? 'Connecting to Google…' : 'Continue with Google'}
			</button>

			<p class="or"><span>or with email</span></p>

			<form class="signin" novalidate onsubmit={signIn}>
				<label>
					<span>Email</span>
					<input type="email" autocomplete="email" bind:value={email} />
				</label>
				<label>
					<span class="row">Password <button type="button" class="link" onclick={reset} disabled={!!busy}>{busy === 'reset' ? 'Sending…' : 'Forgot password?'}</button></span>
					<input type="password" autocomplete="current-password" bind:value={password} />
				</label>
				{#if signInError}<p class="err" role="alert">{signInError}</p>{/if}
				{#if signInNote}<p class="ok" role="status">{signInNote}</p>{/if}
				<button class="primary" type="submit" disabled={!!busy}>{busy === 'email' ? 'Signing in…' : 'Sign in'}</button>
			</form>

			<a class="back" href="/">← Back to the store</a>
		</div>
	</main>
{:else if admin.status === 'unavailable'}
	<main class="gate">
		<div class="card">
			<h1>Connect Supabase first</h1>
			<p>The admin needs the store's Supabase project. Add <code>PUBLIC_SUPABASE_URL</code> and <code>PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> to the site's environment variables, then reload.</p>
		</div>
	</main>
{:else if admin.status === 'needs-setup' || admin.status === 'not-admin'}
	<main class="gate">
		<div class="card wide">
			{#if admin.status === 'needs-setup'}
				<h1>Set up your store database</h1>
				<p>One-time setup, about 2 minutes. It creates the tables for products and settings, a place for product photos, and the security rules that keep the admin private.</p>
				<ol class="setup">
					<li>
						<strong>Copy the setup script</strong>
						<button class="secondary" onclick={() => copy(setupSql, 'setup')}>{copied === 'setup' ? 'Copied ✓' : 'Copy setup script'}</button>
					</li>
					<li>
						<strong>Run it in Supabase</strong>
						<span>Open the <a href={sqlEditor} target="_blank" rel="noopener noreferrer">SQL Editor</a>, paste, and click <em>Run</em>.</span>
					</li>
					<li>
						<strong>Make yourself an admin</strong>
						<span>In a new query, run:</span>
						<code class="block">{addAdminSql}</code>
						<button class="secondary" onclick={() => copy(addAdminSql, 'admin')}>{copied === 'admin' ? 'Copied ✓' : 'Copy'}</button>
					</li>
					<li><strong>Reload this page</strong></li>
				</ol>
			{:else}
				<h1>This account isn't an admin</h1>
				<p>You're signed in as <strong>{account.user.email}</strong>, which doesn't have access to the store admin.</p>
				<p class="muted">Store owner? Add this email as an admin in the Supabase <a href={sqlEditor} target="_blank" rel="noopener noreferrer">SQL Editor</a>, then reload:</p>
				<code class="block">{addAdminSql}</code>
				<button class="secondary" onclick={() => copy(addAdminSql, 'admin')}>{copied === 'admin' ? 'Copied ✓' : 'Copy'}</button>
			{/if}
			<div class="gate-actions">
				<button class="primary" onclick={() => location.reload()}>Reload</button>
				<button class="link" onclick={() => account.signOut()}>Sign in with another account</button>
			</div>
		</div>
	</main>
{:else}
	<div class="shell admin-ui">
		<aside class="side">
			<a class="brand" href="/admin" aria-label="{site.name} admin home">
				<img src={logo} alt="" width="132" height="32" />
				<span>Admin</span>
			</a>
			<nav aria-label="Admin">
				<ul>
					{#each nav as item (item.href)}
						<li>
							<a href={item.href} aria-current={current(item.href) ? 'page' : undefined}>
								<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={item.icon} /></svg>
								{item.label}
							</a>
						</li>
					{/each}
				</ul>
			</nav>
			<div class="side-foot">
				<a href="/" target="_blank" rel="noopener">View store ↗</a>
				<p class="who" title={account.user.email}>{account.user.email}</p>
				<button onclick={() => account.signOut()}>Sign out</button>
			</div>
		</aside>
		<main class="content">
			{@render children()}
		</main>
	</div>
{/if}

<style>
	:global(body:has(.shell)) {
		background: #f6f4f1;
	}

	/* ---------- Gate (loading / sign in / setup) ---------- */

	.gate {
		display: grid;
		place-items: center;
		min-height: 100dvh;
		padding: 24px;
		background: #f6f4f1;
		color: var(--text-dark);
		font-family: var(--font-ui);
	}

	.card {
		display: grid;
		gap: 14px;
		width: min(440px, 100%);
		padding: 36px;
		border-radius: 20px;
		background: var(--white);
		box-shadow: 0 12px 40px -20px rgba(12, 8, 20, 0.25);
	}

	.card.wide {
		width: min(640px, 100%);
	}

	.card h1 {
		margin: 0;
		font-size: 26px;
		font-weight: 600;
		letter-spacing: -0.02em;
	}

	.card p {
		margin: 0;
		font-size: 15px;
		line-height: 1.6;
		color: var(--text-muted);
	}

	.card p strong {
		color: var(--text-dark);
		font-weight: 500;
	}

	.muted {
		color: var(--text-muted);
	}

	.setup {
		display: grid;
		gap: 16px;
		margin: 6px 0 0;
		padding-left: 20px;
		font-size: 15px;
	}

	.setup li {
		display: grid;
		gap: 8px;
		justify-items: start;
	}

	.setup span {
		color: var(--text-muted);
	}

	code {
		padding: 2px 6px;
		border-radius: 6px;
		background: #f3f1ee;
		font-size: 13px;
	}

	code.block {
		display: block;
		width: 100%;
		padding: 12px 14px;
		overflow-x: auto;
		white-space: nowrap;
	}

	.gate-actions {
		display: flex;
		align-items: center;
		gap: 16px;
		margin-top: 8px;
	}

	.primary,
	.secondary {
		height: 44px;
		padding: 0 20px;
		border-radius: 10px;
		font-family: var(--font-ui);
		font-size: 15px;
		font-weight: 500;
	}

	.primary {
		background: var(--ink);
		color: var(--lime);
	}

	.secondary {
		height: 38px;
		border: 1px solid #dcd8d3;
		background: var(--white);
		color: var(--text-dark);
	}

	.link,
	.back {
		font-size: 14px;
		color: var(--text-muted);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.back {
		justify-self: start;
	}

	.gate-logo {
		width: auto;
		height: 36px;
		margin-bottom: 4px;
		justify-self: start;
		filter: invert(1);
	}

	.google {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		width: 100%;
		padding: 13px;
		border: 1px solid #dcd8d3;
		border-radius: 12px;
		background: var(--white);
		font-size: 15px;
		font-weight: 500;
		transition: border-color 0.2s;
	}

	.google:hover:not(:disabled) {
		border-color: var(--text-dark);
	}

	.or {
		display: flex;
		align-items: center;
		gap: 12px;
		font-size: 13px !important;
	}

	.or::before,
	.or::after {
		content: '';
		flex: 1;
		height: 1px;
		background: #ebe7e2;
	}

	.signin {
		display: grid;
		gap: 14px;
	}

	.signin label {
		display: grid;
		gap: 6px;
		font-size: 14px;
		font-weight: 500;
	}

	.signin .row {
		display: flex;
		justify-content: space-between;
	}

	.signin input {
		width: 100%;
		padding: 12px 14px;
		border: 1px solid #dcd8d3;
		border-radius: 10px;
		font: inherit;
		font-weight: 400;
	}

	.signin input:focus {
		border-color: var(--text-dark);
		outline: none;
	}

	.signin .link {
		font-size: 13px;
		font-weight: 400;
		color: var(--text-muted);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.err {
		color: #b42318 !important;
		font-size: 14px !important;
	}

	.ok {
		color: #1a7f37 !important;
		font-size: 14px !important;
	}

	a {
		color: inherit;
	}

	/* ---------- Shell ---------- */

	.shell {
		display: grid;
		grid-template-columns: 240px 1fr;
		min-height: 100dvh;
		font-family: var(--font-ui);
		color: var(--text-dark);
	}

	.side {
		position: sticky;
		top: 0;
		display: flex;
		flex-direction: column;
		gap: 28px;
		height: 100dvh;
		padding: 24px 16px;
		background: var(--ink);
		color: var(--white);
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 0 8px;
		text-decoration: none;
	}

	.brand span {
		padding: 3px 8px;
		border-radius: 999px;
		background: var(--lime);
		color: var(--ink);
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	nav ul {
		display: grid;
		gap: 4px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	nav a {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 11px 12px;
		border-radius: 10px;
		color: rgba(255, 255, 255, 0.72);
		font-size: 15px;
		text-decoration: none;
		transition:
			background 0.2s,
			color 0.2s;
	}

	nav a:hover {
		background: rgba(255, 255, 255, 0.08);
		color: var(--white);
	}

	nav a[aria-current='page'] {
		background: var(--lime);
		color: var(--ink);
		font-weight: 500;
	}

	.side-foot {
		display: grid;
		gap: 10px;
		margin-top: auto;
		padding: 16px 8px 0;
		border-top: 1px solid rgba(255, 255, 255, 0.12);
		font-size: 14px;
	}

	.side-foot a,
	.side-foot button {
		justify-self: start;
		color: rgba(255, 255, 255, 0.8);
		text-decoration: none;
	}

	.side-foot a:hover,
	.side-foot button:hover {
		color: var(--lime);
	}

	.who {
		margin: 0;
		overflow: hidden;
		font-size: 13px;
		color: rgba(255, 255, 255, 0.5);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.content {
		min-width: 0;
		padding: clamp(24px, 4vw, 48px);
		background: #f6f4f1;
	}

	@media (max-width: 860px) {
		.shell {
			grid-template-columns: 1fr;
		}

		.side {
			position: static;
			height: auto;
			gap: 14px;
			padding: 14px 16px;
		}

		nav ul {
			display: flex;
			overflow-x: auto;
		}

		nav a {
			white-space: nowrap;
		}

		.side-foot {
			display: none;
		}
	}
</style>
