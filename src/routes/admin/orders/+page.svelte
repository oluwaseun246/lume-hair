<script lang="ts">
	import { admin } from '#lib/admin.svelte.ts';
	import { shippingMethods, type Order } from '#lib/orders.svelte.ts';
	import { money } from '#lib/components/cart/format.ts';

	let orders = $state<Order[]>([]);
	let stripeMode = $state<'test' | 'live' | null>(null);
	let loading = $state(true);
	let error = $state('');
	let query = $state('');
	let open = $state<string | null>(null);

	async function load() {
		loading = true;
		error = '';
		try {
			const res = await fetch('/api/admin/orders', { headers: { authorization: `Bearer ${await admin.token()}` } });
			if (!res.ok) throw new Error(res.status === 403 ? 'Your account can’t see orders.' : 'Couldn’t load orders from Stripe.');
			const data = await res.json();
			orders = data.orders;
			stripeMode = data.stripeMode;
		} catch (e) {
			error = (e as Error).message;
		} finally {
			loading = false;
		}
	}
	load();

	const shown = $derived(
		orders.filter((o) => {
			const q = query.trim().toLowerCase();
			if (!q) return true;
			return `${o.id} ${o.email} ${o.address.firstName} ${o.address.lastName} ${o.lines.map((l) => l.name).join(' ')}`
				.toLowerCase()
				.includes(q);
		})
	);

	const date = (iso: string) =>
		new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
	const itemCount = (o: Order) => o.lines.reduce((n, l) => n + l.qty, 0);
	const stripeLink = (o: Order) =>
		o.paymentIntentId ? `https://dashboard.stripe.com/${stripeMode === 'test' ? 'test/' : ''}payments/${o.paymentIntentId}` : null;
</script>

<div class="page-head">
	<div>
		<h1>Orders</h1>
		<p>Paid orders from Stripe, newest first.{stripeMode === 'test' ? ' Stripe is in test mode, so these are test payments.' : ''}</p>
	</div>
	<button class="btn" onclick={load} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh'}</button>
</div>

{#if error}<p class="notice error" role="alert">{error}</p>{/if}

{#if loading && !orders.length}
	<p class="muted">Loading orders…</p>
{:else if stripeMode === null && !error}
	<p class="notice info">Stripe isn't connected yet, so there are no orders to show. Add the Stripe secret key to start taking payments.</p>
{:else if !orders.length && !error}
	<div class="panel">
		<h2>No orders yet</h2>
		<p class="muted">Paid orders will appear here as soon as customers check out.</p>
	</div>
{:else if orders.length}
	<input class="search" type="search" placeholder="Search by order, name, email or product" aria-label="Search orders" bind:value={query} />

	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					<th>Order</th>
					<th>Date</th>
					<th>Customer</th>
					<th>Items</th>
					<th>Delivery</th>
					<th class="num">Total</th>
				</tr>
			</thead>
			<tbody>
				{#each shown as o (o.id)}
					<tr class="row" class:open={open === o.id}>
						<td>
							<button class="order-id" aria-expanded={open === o.id} onclick={() => (open = open === o.id ? null : o.id)}>
								<span class="chev" aria-hidden="true">›</span>{o.id}
							</button>
						</td>
						<td class="nowrap">{date(o.placedAt)}</td>
						<td>
							<span class="cust">{o.address.firstName} {o.address.lastName}</span>
							<span class="muted small">{o.email}</span>
						</td>
						<td>{itemCount(o) || '—'}</td>
						<td><span class="pill">{shippingMethods[o.shipping]?.label ?? o.shipping}</span></td>
						<td class="num strong">{money(o.total)}</td>
					</tr>
					{#if open === o.id}
						<tr class="details">
							<td colspan="6">
								<div class="detail-grid">
									<div>
										<p class="label">Items</p>
										{#if o.lines.length}
											<ul class="items">
												{#each o.lines as l (l.key)}
													<li>
														{#if l.image}<img class="thumb" src={l.image} alt="" width="44" height="55" />{/if}
														<span>
															<strong>{l.qty}× {l.name}</strong>
															{#if Object.keys(l.options).length}<span class="muted small">{Object.entries(l.options).map(([k, v]) => `${k}: ${v}`).join(' · ')}</span>{/if}
														</span>
														<span class="num">{money(l.price * l.qty)}</span>
													</li>
												{/each}
											</ul>
										{:else}
											<p class="muted small">Item details weren't recorded for this order. See it in Stripe.</p>
										{/if}
										<dl class="totals">
											<div><dt>Subtotal</dt><dd>{money(o.subtotal)}</dd></div>
											{#if o.discount}<div><dt>Discount {o.promo ? `(${o.promo})` : ''}</dt><dd>−{money(o.discount)}</dd></div>{/if}
											<div><dt>Shipping</dt><dd>{o.shippingCost ? money(o.shippingCost) : 'Free'}</dd></div>
											<div class="strong"><dt>Total</dt><dd>{money(o.total)}</dd></div>
										</dl>
									</div>
									<div>
										<p class="label">Ship to</p>
										<address>
											{o.address.firstName} {o.address.lastName}<br />
											{o.address.address1}{#if o.address.address2}, {o.address.address2}{/if}<br />
											{o.address.city}{#if o.address.region}, {o.address.region}{/if} {o.address.postalCode}<br />
											{o.address.country}
										</address>
										{#if o.address.phone}<p class="small">📞 <a href="tel:{o.address.phone}">{o.address.phone}</a></p>{/if}
										<p class="small">✉️ <a href="mailto:{o.email}?subject=Your order {o.id}">{o.email}</a></p>
										{#if stripeLink(o)}
											<a class="btn small" href={stripeLink(o)} target="_blank" rel="noopener noreferrer">View payment in Stripe ↗</a>
										{/if}
									</div>
								</div>
							</td>
						</tr>
					{/if}
				{:else}
					<tr><td colspan="6" class="muted">No orders match.</td></tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="hint">Refunds and receipts are handled in your Stripe dashboard.</p>
{/if}

<style>
	.search {
		max-width: 360px;
		margin-bottom: 16px;
	}

	.num {
		text-align: right;
	}

	.strong {
		font-weight: 600;
	}

	.nowrap {
		white-space: nowrap;
	}

	.small {
		font-size: 13px;
	}

	.cust {
		display: block;
		font-weight: 500;
	}

	.order-id {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-family: var(--font-ui);
		font-size: 14px;
		font-weight: 600;
	}

	.chev {
		display: inline-block;
		font-size: 18px;
		line-height: 1;
		transition: transform 0.2s;
	}

	.row.open .chev {
		transform: rotate(90deg);
	}

	.row.open td {
		border-bottom: 0;
		background: #faf9f7;
	}

	.details td {
		background: #faf9f7;
	}

	.detail-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
		gap: 32px;
		padding: 8px 4px 12px;
	}

	.label {
		margin: 0 0 10px;
		font-size: 12px;
		font-weight: 500;
		letter-spacing: 0.04em;
		color: var(--text-muted);
		text-transform: uppercase;
	}

	.items {
		display: grid;
		gap: 10px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.items li {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 12px;
	}

	.items span:nth-child(2) {
		display: grid;
		gap: 2px;
	}

	.items strong {
		font-weight: 500;
	}

	.totals {
		display: grid;
		gap: 6px;
		max-width: 320px;
		margin: 16px 0 0 auto;
	}

	.totals div {
		display: flex;
		justify-content: space-between;
	}

	.totals dt,
	.totals dd {
		margin: 0;
	}

	address {
		font-style: normal;
		line-height: 1.6;
	}

	.details p {
		margin: 10px 0 0;
	}

	.details .btn {
		margin-top: 14px;
	}

	.details a:not(.btn) {
		color: var(--text-dark);
	}

	.hint {
		margin-top: 12px;
	}

	@media (max-width: 760px) {
		.detail-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
