<!--
	Account: sign in / create account when signed out, dashboard when signed in.
	Accounts are real when Supabase is configured, demo (this browser only) otherwise: see #lib/account.svelte.ts.
-->
<script lang="ts">
	import type { CatalogItem } from '#lib/data/catalog.ts';
	import { site } from '#lib/site.ts';
	import { page } from '$app/state';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import Button from '#lib/components/Button.svelte';
	import ProductCard from '#lib/components/ProductCard.svelte';
	import { account, authEnabled } from '#lib/account.svelte.ts';
	import { cart } from '#lib/cart.svelte.ts';
	import { ui } from '#lib/ui.svelte.ts';
	import { orders } from '#lib/orders.svelte.ts';
	import { money } from '#lib/components/cart/format.ts';
	import { admin } from '#lib/admin.svelte.ts';

	/** Live products (from the database, or the demo set): see src/routes/+layout.server.ts. */
	const catalog = $derived<CatalogItem[]>(page.data.catalog ?? []);

	// Signed-out visitors get the sign-in modal straight away.
	$effect(() => {
		if (account.ready && !account.user) ui.openAuth();
	});

	// Store owners get a shortcut to the admin panel.
	$effect(() => {
		if (authEnabled && account.user) admin.check(account.user.email);
	});

	// ---------- Dashboard ----------

	const tabs = [
		{ id: 'overview', label: 'Overview' },
		{ id: 'orders', label: 'Orders' },
		{ id: 'wishlist', label: 'Wishlist' },
		{ id: 'details', label: 'Account Details' }
	] as const;

	const tab = $derived(tabs.find((t) => t.id === page.url.searchParams.get('tab'))?.id ?? 'overview');

	const saved = $derived(
		account.wishlist
			.map((id) => catalog.find((p) => p.id === id))
			.filter((p) => p != null)
			.map((p) => ({ ...p, href: `/shop/${p.id}` }))
	);

	const myOrders = $derived(account.user ? orders.forEmail(account.user.email) : []);

	// Opening the Orders tab picks up orders placed since sign-in (or on another device).
	$effect(() => {
		if (tab === 'orders' && account.user) account.refreshOrders();
	});

	const firstName = $derived(account.user?.name.split(' ')[0] ?? '');
	const memberSince = $derived(
		account.user
			? new Date(account.user.memberSince).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
			: ''
	);

	let editName = $state('');
	let detailsSaved = $state(false);
	$effect.pre(() => {
		editName = account.user?.name ?? '';
	});

	let detailsError = $state('');

	async function saveDetails(e: SubmitEvent) {
		e.preventDefault();
		if (!editName.trim()) return;
		detailsError = '';
		const { error } = await account.updateName(editName);
		if (error) {
			detailsError = error;
			return;
		}
		detailsSaved = true;
		setTimeout(() => (detailsSaved = false), 2500);
	}

	// ---------- Password ----------

	let newPassword = $state('');
	let passwordError = $state('');
	let passwordSaved = $state(false);
	let passwordBusy = $state(false);

	async function savePassword(e: SubmitEvent) {
		e.preventDefault();
		passwordError = newPassword.length < 8 ? 'Use at least 8 characters.' : '';
		if (passwordError) return;
		passwordBusy = true;
		const { error } = await account.updatePassword(newPassword);
		passwordBusy = false;
		if (error) {
			passwordError = error;
			return;
		}
		newPassword = '';
		passwordSaved = true;
		setTimeout(() => (passwordSaved = false), 2500);
	}
</script>

<svelte:head>
	<title>{account.user ? 'My Account' : 'Sign In'} — {site.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Header solid />

<main class="account-page">
	{#if !account.ready}
		<div class="placeholder" aria-hidden="true"></div>
	{:else if !account.user}
		<!-- ================= Signed out ================= -->
		<section class="gate">
			<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
				<circle cx="24" cy="17" r="8" fill="none" stroke="currentColor" stroke-width="1.6" />
				<path d="M9 40c1.8-8 8-12 15-12s13.2 4 15 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
			</svg>
			<h1>Sign in to view your account</h1>
			<p>Track orders, manage your wishlist and update your details.</p>
			<div class="gate-actions">
				<Button onclick={() => ui.openAuth('signin')} size="lg">Sign In</Button>
				<button class="outline" onclick={() => ui.openAuth('register')}>Create Account</button>
			</div>
		</section>
	{:else}
		<!-- ================= Signed in ================= -->
		<section class="dash">
			<header class="dash-head">
				<div>
					<p class="eyebrow">My Account</p>
					<h1 class="hello">
						{#if account.user.avatar}
							<img class="avatar" src={account.user.avatar} alt="" width="48" height="48" referrerpolicy="no-referrer" />
						{/if}
						Hello, {firstName}
					</h1>
				</div>
				<div class="head-actions">
					{#if admin.status === 'admin'}<a class="signout admin-link" href="/admin">Store admin</a>{/if}
					<button class="signout" onclick={() => account.signOut()}>Sign out</button>
				</div>
			</header>

			<div class="dash-layout">
				<nav class="dash-nav" aria-label="Account sections">
					{#each tabs as t (t.id)}
						<a
							href="?tab={t.id}"
							data-sveltekit-reset="false"
							data-sveltekit-replacestate
							aria-current={tab === t.id ? 'page' : undefined}
						>
							{t.label}
							{#if t.id === 'wishlist' && saved.length}<span class="badge">{saved.length}</span>{/if}
						</a>
					{/each}
				</nav>

				<div class="dash-body">
					{#if tab === 'overview'}
						<ul class="stats">
							<li><a href="?tab=orders" data-sveltekit-reset="false"><span class="stat-num">{myOrders.length}</span><span>Orders</span></a></li>
							<li><a href="?tab=wishlist" data-sveltekit-reset="false"><span class="stat-num">{saved.length}</span><span>Saved items</span></a></li>
							<li>
								<button onclick={() => ui.openCart()}>
									<span class="stat-num">{cart.count}</span><span>In your cart</span>
								</button>
							</li>
						</ul>

						<div class="panel">
							<h2>Profile</h2>
							<dl class="profile">
								<div><dt>Name</dt><dd>{account.user.name}</dd></div>
								<div><dt>Email</dt><dd>{account.user.email}</dd></div>
								<div><dt>Member since</dt><dd>{memberSince}</dd></div>
								{#if account.user.provider === 'google'}
									<div><dt>Signed in with</dt><dd>Google</dd></div>
								{/if}
							</dl>
							<a class="text-link" href="?tab=details" data-sveltekit-reset="false">Edit details</a>
						</div>
					{:else if tab === 'orders'}
						{#if myOrders.length}
							<ul class="order-list">
								{#each myOrders as o (o.id)}
									<li>
										<a href="/checkout/success?order={o.id}">
											<span class="o-head">
												<span class="o-id">{o.id}</span>
												<span class="o-status" class:shipped={o.status === 'Shipped'} class:delivered={o.status === 'Delivered'}>{o.status}</span>
											</span>
											<span class="o-meta">
												{new Date(o.placedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
												· {o.lines.reduce((n, l) => n + l.qty, 0)} {o.lines.reduce((n, l) => n + l.qty, 0) === 1 ? 'item' : 'items'} · {money(o.total)}
											</span>
											{#if o.tracking}<span class="o-meta">Tracking: <strong>{o.tracking}</strong></span>{/if}
											<span class="o-thumbs">
												{#each o.lines.filter((l) => l.image).slice(0, 4) as l (l.key)}
													<img src={l.image} alt="" width="48" height="60" />
												{/each}
											</span>
											<span class="o-link">View order →</span>
										</a>
									</li>
								{/each}
							</ul>
						{:else if orders.syncing}
							<div class="empty">
								<p>Loading your orders…</p>
							</div>
						{:else}
							<div class="empty">
								<h2>No orders yet</h2>
								<p>When you place an order, you'll be able to track it here.</p>
								<Button href="/shop">Start Shopping</Button>
							</div>
						{/if}
					{:else if tab === 'wishlist'}
						{#if saved.length}
							<ul class="wish-grid">
								{#each saved as item (item.id)}
									<li><ProductCard product={item} /></li>
								{/each}
							</ul>
						{:else}
							<div class="empty">
								<h2>Your wishlist is empty</h2>
								<p>Tap the heart on any product to save it for later.</p>
								<Button href="/shop">Browse the Shop</Button>
							</div>
						{/if}
					{:else}
						<form class="panel details" onsubmit={saveDetails}>
							<h2>Account Details</h2>
							<div class="field">
								<label for="d-name">Full name</label>
								<input id="d-name" autocomplete="name" bind:value={editName} required />
							</div>
							<div class="field">
								<label for="d-email">Email</label>
								<input id="d-email" type="email" value={account.user.email} disabled aria-describedby="d-email-hint" />
								<p class="hint" id="d-email-hint">Contact us to change the email on your account.</p>
							</div>
							<div class="save-row">
								<Button type="submit">Save Changes</Button>
								{#if detailsSaved}<p class="saved" role="status">Saved</p>{/if}
							</div>
							{#if detailsError}<p class="form-error" role="alert">{detailsError}</p>{/if}
						</form>

						{#if authEnabled}
							<form class="panel details" onsubmit={savePassword} novalidate>
								<h2>{account.user.provider === 'google' ? 'Add a Password' : 'Change Password'}</h2>
								{#if account.user.provider === 'google'}
									<p class="hint">You sign in with Google. Add a password to also sign in with your email.</p>
								{/if}
								<div class="field">
									<label for="d-password">New password</label>
									<input
										id="d-password"
										type="password"
										autocomplete="new-password"
										bind:value={newPassword}
										oninput={() => (passwordError = '')}
										aria-invalid={!!passwordError}
										aria-describedby="d-password-hint"
									/>
									<p class="hint" id="d-password-hint">At least 8 characters.</p>
								</div>
								<div class="save-row">
									<Button type="submit" disabled={passwordBusy}>{passwordBusy ? 'Saving…' : 'Update Password'}</Button>
									{#if passwordSaved}<p class="saved" role="status">Password updated</p>{/if}
								</div>
								{#if passwordError}<p class="form-error" role="alert">{passwordError}</p>{/if}
							</form>
						{/if}
					{/if}
				</div>
			</div>
		</section>
	{/if}
</main>

<Footer />

<style>
	.account-page {
		background: var(--paper);
		color: var(--text-dark);
		padding-top: 68px;
	}

	.placeholder {
		min-height: 70vh;
	}

	/* ================= Signed out ================= */

	.gate {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
		min-height: 60vh;
		padding: clamp(64px, 10vw, 140px) var(--section-x);
		text-align: center;
	}

	.gate svg {
		color: var(--text-muted);
	}

	.gate h1 {
		margin: 8px 0 0;
	}

	.gate p {
		margin: 0;
		font-size: 17px;
		color: var(--text-muted);
	}

	.gate-actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 12px;
		margin-top: 20px;
	}

	/* Matches <Button size="lg"> dimensions. */
	.outline {
		height: 50px;
		padding: 0 22px;
		border: 1px solid #dcd8d3;
		border-radius: 12px;
		font-size: 18px;
		transition: border-color 0.2s;
	}

	.outline:hover {
		border-color: var(--text-dark);
	}

	h1 {
		font-family: var(--font-ui);
		font-size: clamp(30px, 2.8vw, 40px);
		font-weight: 500;
		letter-spacing: -0.02em;
	}

	form {
		display: grid;
		gap: 20px;
		margin-top: 28px;
	}

	form :global(.btn) {
		justify-self: start;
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
		padding: 14px 16px;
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

	input:disabled {
		background: #f3f1ee;
		color: var(--text-muted);
	}

	.hint {
		margin: 0;
		font-size: 14px;
		color: var(--text-muted);
	}

	/* ================= Dashboard ================= */

	.dash {
		padding: clamp(32px, 4vw, 56px) var(--section-x) var(--section-y);
	}

	.dash-head {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 24px;
		padding-bottom: 28px;
		border-bottom: 1px solid #ece9e5;
	}

	.eyebrow {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		margin: 0;
		font-size: 17px;
		font-weight: 300;
		color: var(--text-muted);
	}

	.eyebrow::before {
		content: '';
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--accent);
	}

	.dash-head h1 {
		margin-top: 10px;
	}

	.hello {
		display: flex;
		align-items: center;
		gap: 14px;
	}

	.avatar {
		width: 48px;
		height: 48px;
		border-radius: 50%;
		object-fit: cover;
	}

	.signout {
		padding: 10px 20px;
		border: 1px solid #dcd8d3;
		border-radius: 999px;
		font-family: var(--font-ui);
		font-size: 15px;
		transition: border-color 0.2s;
	}

	.signout:hover {
		border-color: var(--text-dark);
	}

	.head-actions {
		display: flex;
		gap: 10px;
	}

	.admin-link {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--white);
		text-decoration: none;
	}

	.dash-layout {
		display: grid;
		grid-template-columns: 220px 1fr;
		gap: clamp(32px, 4vw, 64px);
		padding-top: 32px;
	}

	.dash-nav {
		display: grid;
		align-content: start;
		gap: 4px;
	}

	.dash-nav a {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 12px 16px;
		border-radius: 10px;
		font-family: var(--font-ui);
		font-size: 15px;
		transition: background 0.15s;
	}

	.dash-nav a:hover {
		background: #f5f3f0;
	}

	.dash-nav a[aria-current='page'] {
		background: var(--ink);
		color: var(--lime);
	}

	.badge {
		min-width: 22px;
		padding: 2px 7px;
		border-radius: 999px;
		background: var(--accent);
		color: var(--white);
		font-size: 12px;
		text-align: center;
	}

	.stats {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 12px;
		margin: 0 0 24px;
		padding: 0;
		list-style: none;
	}

	.stats a,
	.stats button {
		display: grid;
		gap: 4px;
		width: 100%;
		padding: 24px;
		background: #f7f5f2;
		text-align: left;
		font-size: 15px;
		color: var(--text-muted);
		transition: background 0.2s;
	}

	.stats a:hover,
	.stats button:hover {
		background: #efebe6;
	}

	.stat-num {
		font-family: var(--font-ui);
		font-size: 36px;
		font-weight: 500;
		color: var(--text-dark);
	}

	.panel {
		padding: clamp(24px, 2.6vw, 36px);
		border: 1px solid #ece9e5;
	}

	.panel h2,
	.empty h2 {
		margin: 0;
		font-family: var(--font-ui);
		font-size: 20px;
		font-weight: 500;
	}

	.profile {
		margin: 16px 0;
		font-family: var(--font-ui);
		font-size: 15px;
	}

	.profile div {
		display: grid;
		grid-template-columns: 140px 1fr;
		padding: 10px 0;
	}

	.profile div + div {
		border-top: 1px dashed #ece9e5;
	}

	.profile dt {
		color: var(--text-muted);
	}

	.profile dd {
		margin: 0;
		overflow-wrap: anywhere;
	}

	.text-link {
		font-family: var(--font-ui);
		font-size: 15px;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
		padding: clamp(48px, 6vw, 88px) 24px;
		border: 1px dashed #dcd8d3;
		text-align: center;
	}

	.empty p {
		margin: 0 0 12px;
		color: var(--text-muted);
	}

	.order-list {
		display: grid;
		gap: 12px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.order-list a {
		display: grid;
		gap: 10px;
		padding: 22px 24px;
		border: 1px solid #ece9e5;
		border-radius: 14px;
		transition: border-color 0.2s;
	}

	.order-list a:hover {
		border-color: var(--ink);
	}

	.o-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.o-id {
		font-family: var(--font-ui);
		font-size: 17px;
		font-weight: 500;
	}

	.o-status {
		padding: 4px 12px;
		border-radius: 999px;
		background: #fdf6d8;
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 500;
	}

	.o-status.shipped {
		background: #e3efff;
	}

	.o-status.delivered {
		background: #e4f5e9;
	}

	.o-meta {
		font-size: 15px;
		color: var(--text-muted);
	}

	.o-thumbs {
		display: flex;
		gap: 8px;
	}

	.o-thumbs img {
		width: 48px;
		height: 60px;
		object-fit: cover;
		border-radius: 6px;
		background: #eeeae8;
	}

	.o-link {
		font-family: var(--font-ui);
		font-size: 15px;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.wish-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 32px 12px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.form-error {
		margin: 0;
		font-size: 14px;
		color: #c4432a;
	}

	.details + .details {
		margin-top: 20px;
	}

	.details {
		max-width: 560px;
		margin: 0;
	}

	.save-row {
		display: flex;
		align-items: center;
		gap: 16px;
	}

	.saved {
		margin: 0;
		font-size: 15px;
		color: var(--text-muted);
	}

	/* ---------- Responsive ---------- */

	@media (max-width: 900px) {
		.dash-layout {
			grid-template-columns: 1fr;
		}

		.dash-nav {
			display: flex;
			overflow-x: auto;
			scrollbar-width: none;
		}

		.dash-nav a {
			flex: none;
			gap: 8px;
		}

		.wish-grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (max-width: 560px) {
		.stats {
			grid-template-columns: 1fr;
		}

		.dash-head {
			flex-direction: column;
			align-items: flex-start;
		}
	}
</style>
