<script lang="ts">
	import { account } from '#lib/account.svelte.ts';
	import { admin, type AdminProduct } from '#lib/admin.svelte.ts';
	import { money } from '#lib/components/cart/format.ts';
	import type { Order } from '#lib/orders.svelte.ts';

	let products = $state<AdminProduct[]>([]);
	let orders = $state<Order[]>([]);
	let stripeMode = $state<'test' | 'live' | null | undefined>(undefined);
	let loading = $state(true);

	Promise.all([
		admin.listProducts().then((p) => (products = p)),
		admin
			.orders(365)
			.then((d) => {
				orders = d.orders;
				stripeMode = d.stripeMode;
			})
			.catch(() => (stripeMode = null))
	])
		.catch(() => {})
		.finally(() => (loading = false));

	const monthAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
	const recent = $derived(orders.filter((o) => Date.parse(o.placedAt) >= monthAgo));
	const revenue = $derived(recent.reduce((n, o) => n + o.total, 0));
	const firstName = $derived(account.user?.name.split(' ')[0] ?? '');

	const stats = $derived([
		{ label: 'Revenue, last 30 days', value: money(revenue), href: '/admin/orders' },
		{ label: 'Orders, last 30 days', value: String(recent.length), href: '/admin/orders' },
		{ label: 'Orders to ship', value: String(orders.filter((o) => o.status === 'Processing').length), href: '/admin/orders' },
		{ label: 'Products live', value: String(products.filter((p) => p.published).length), href: '/admin/products' }
	]);
</script>

<div class="page-head">
	<div>
		<h1>Welcome back{firstName ? `, ${firstName}` : ''}</h1>
		<p>Here's how the store is doing.</p>
	</div>
	<a class="btn primary" href="/admin/products/new">+ Add product</a>
</div>

{#if stripeMode === 'test'}
	<p class="notice info">Payments are in <strong>Stripe test mode</strong>: no real money is taken. Switch to live keys when you're ready to sell.</p>
{:else if stripeMode === null}
	<p class="notice info">Stripe isn't connected, so checkout runs in demo mode. Add the Stripe secret key to take payments.</p>
{/if}

<ul class="stats" aria-busy={loading}>
	{#each stats as s (s.label)}
		<li>
			<a href={s.href}>
				<span class="value">{loading ? '—' : s.value}</span>
				<span class="muted">{s.label}</span>
			</a>
		</li>
	{/each}
</ul>

<div class="cols">
	<section class="panel">
		<div class="panel-head">
			<h2>Recent orders</h2>
			<a href="/admin/orders">View all</a>
		</div>
		{#if loading}
			<p class="muted">Loading…</p>
		{:else if orders.length}
			<ul class="list">
				{#each orders.slice(0, 5) as o (o.id)}
					<li>
						<span>
							<strong>{o.address.firstName} {o.address.lastName}</strong>
							<span class="muted small">{o.id} · {new Date(o.placedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
						</span>
						<span class="strong">{money(o.total)}</span>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="muted">No orders yet. They'll show up here as soon as customers check out.</p>
		{/if}
	</section>

	<section class="panel">
		<div class="panel-head">
			<h2>Needs attention</h2>
		</div>
		{#if loading}
			<p class="muted">Loading…</p>
		{:else}
			{@const soldOut = products.filter((p) => !p.inStock)}
			{@const hidden = products.filter((p) => !p.published)}
			{@const toShip = orders.filter((o) => o.status === 'Processing').length}
			{#if toShip}
				<p class="ship"><a href="/admin/orders">{toShip} {toShip === 1 ? 'order is' : 'orders are'} waiting to ship →</a></p>
			{/if}
			{#if !products.length}
				<p class="muted">No products yet. <a href="/admin/products">Add your first product</a> or import the samples.</p>
			{:else if !soldOut.length && !hidden.length}
				<p class="muted">All products are live and in stock. ✓</p>
			{:else}
				<ul class="list">
					{#each soldOut as p (p.id)}
						<li><a href="/admin/products/{p.id}">{p.name}</a><span class="pill warn">Sold out</span></li>
					{/each}
					{#each hidden as p (p.id)}
						<li><a href="/admin/products/{p.id}">{p.name}</a><span class="pill off">Hidden</span></li>
					{/each}
				</ul>
			{/if}
		{/if}

		<h2 class="quick-title">Quick links</h2>
		<div class="quick">
			<a class="btn small" href="/admin/products/new">Add product</a>
			<a class="btn small" href="/admin/homepage">Edit homepage</a>
			<a class="btn small" href="/admin/reports">See reports</a>
			<a class="btn small" href="/admin/settings">Edit store details</a>
			<a class="btn small" href="/" target="_blank" rel="noopener">View store ↗</a>
		</div>
	</section>
</div>

<style>
	.stats {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 16px;
		margin: 0 0 20px;
		padding: 0;
		list-style: none;
	}

	.stats a {
		display: grid;
		gap: 6px;
		padding: 20px;
		border: 1px solid #ebe7e2;
		border-radius: 16px;
		background: var(--white);
		color: inherit;
		text-decoration: none;
		transition: border-color 0.2s;
	}

	.stats a:hover {
		border-color: var(--ink);
	}

	.value {
		font-size: 28px;
		font-weight: 600;
		letter-spacing: -0.02em;
	}

	.cols {
		display: grid;
		grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
		gap: 20px;
		align-items: start;
	}

	.cols :global(.panel + .panel) {
		margin-top: 0;
	}

	.panel-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
	}

	.panel-head a {
		font-size: 14px;
		color: var(--text-muted);
	}

	.list {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.list li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 12px 0;
		border-bottom: 1px solid #f1eeea;
	}

	.list li:last-child {
		border-bottom: 0;
	}

	.list li > span:first-child {
		display: grid;
		gap: 2px;
	}

	.list strong {
		font-weight: 500;
	}

	.list a {
		color: var(--text-dark);
	}

	.small {
		font-size: 13px;
	}

	.strong {
		font-weight: 600;
	}

	.ship {
		margin: 0 0 8px;
		padding: 12px 14px;
		border-radius: 10px;
		background: #fdf0d8;
		font-weight: 500;
	}

	.ship a {
		color: #8a5a00;
	}

	.quick-title {
		margin-top: 24px !important;
	}

	.quick {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	@media (max-width: 1000px) {
		.stats {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.cols {
			grid-template-columns: 1fr;
		}
	}
</style>
