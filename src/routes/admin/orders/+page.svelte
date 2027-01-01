<script lang="ts">
	import { admin } from '#lib/admin.svelte.ts';
	import { shippingMethods, type Order } from '#lib/orders.svelte.ts';
	import { money } from '#lib/components/cart/format.ts';
	import { downloadCsv } from '../csv.ts';

	let orders = $state<Order[]>([]);
	let stripeMode = $state<'test' | 'live' | null>(null);
	let loading = $state(true);
	let error = $state('');
	let query = $state('');
	let filter = $state<'all' | 'Processing' | 'Shipped' | 'Delivered'>('all');
	let open = $state<string | null>(null);

	async function load(fresh = false) {
		loading = true;
		error = '';
		try {
			const data = await admin.orders(365, fresh);
			orders = data.orders;
			stripeMode = data.stripeMode;
		} catch (e) {
			error = (e as Error).message;
		} finally {
			loading = false;
		}
	}
	load();

	const counts = $derived({
		all: orders.length,
		Processing: orders.filter((o) => o.status === 'Processing').length,
		Shipped: orders.filter((o) => o.status === 'Shipped').length,
		Delivered: orders.filter((o) => o.status === 'Delivered').length
	});
	const filters = [
		['all', 'All'],
		['Processing', 'To ship'],
		['Shipped', 'Shipped'],
		['Delivered', 'Delivered']
	] as const;

	const shown = $derived(
		orders.filter((o) => {
			if (filter !== 'all' && o.status !== filter) return false;
			const q = query.trim().toLowerCase();
			if (!q) return true;
			return `${o.id} ${o.email} ${o.address.firstName} ${o.address.lastName} ${o.tracking ?? ''} ${o.lines.map((l) => l.name).join(' ')}`
				.toLowerCase()
				.includes(q);
		})
	);

	// ---------- Status / tracking ----------

	let editStatus = $state<Order['status']>('Processing');
	let editTracking = $state('');
	let saving = $state(false);
	let saveMsg = $state('');

	function toggle(o: Order) {
		open = open === o.id ? null : o.id;
		editStatus = o.status;
		editTracking = o.tracking ?? '';
		saveMsg = '';
	}

	async function saveStatus(o: Order) {
		if (!o.paymentIntentId) return;
		saving = true;
		saveMsg = '';
		try {
			await admin.updateOrder(o.paymentIntentId, editStatus, editTracking);
			o.status = editStatus;
			o.tracking = editTracking.trim() || undefined;
			saveMsg = 'Saved. The customer sees this in their account.';
		} catch (e) {
			saveMsg = (e as Error).message;
		} finally {
			saving = false;
		}
	}

	const shippedEmail = (o: Order) =>
		`mailto:${o.email}?subject=${encodeURIComponent(`Your order ${o.id} is on its way`)}&body=${encodeURIComponent(
			`Hi ${o.address.firstName},\n\nGood news: your order ${o.id} has shipped.${o.tracking ? `\nTracking: ${o.tracking}` : ''}\n\nThank you for shopping with us!`
		)}`;

	// ---------- Export ----------

	function exportCsv() {
		downloadCsv(
			`orders-${new Date().toISOString().slice(0, 10)}.csv`,
			['Order', 'Date', 'Status', 'Customer', 'Email', 'Phone', 'Address', 'City', 'Region', 'Postcode', 'Country', 'Items', 'Subtotal', 'Discount', 'Promo', 'Shipping', 'Delivery', 'Total', 'Tracking'],
			shown.map((o) => [
				o.id,
				o.placedAt.slice(0, 10),
				o.status,
				`${o.address.firstName} ${o.address.lastName}`.trim(),
				o.email,
				o.address.phone,
				[o.address.address1, o.address.address2].filter(Boolean).join(', '),
				o.address.city,
				o.address.region,
				o.address.postalCode,
				o.address.country,
				o.lines.map((l) => `${l.qty}x ${l.name}${Object.keys(l.options).length ? ` (${Object.values(l.options).join(', ')})` : ''}`).join('; '),
				o.subtotal,
				o.discount,
				o.promo ?? '',
				o.shippingCost,
				shippingMethods[o.shipping]?.label ?? o.shipping,
				o.total,
				o.tracking ?? ''
			])
		);
	}

	const date = (iso: string) =>
		new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
	const itemCount = (o: Order) => o.lines.reduce((n, l) => n + l.qty, 0);
	const stripeLink = (o: Order) =>
		o.paymentIntentId ? `https://dashboard.stripe.com/${stripeMode === 'test' ? 'test/' : ''}payments/${o.paymentIntentId}` : null;
	const pillClass = (s: Order['status']) => (s === 'Delivered' ? 'good' : s === 'Shipped' ? 'info' : 'warn');
</script>

<div class="page-head">
	<div>
		<h1>Orders</h1>
		<p>Paid orders from Stripe, newest first.{stripeMode === 'test' ? ' Stripe is in test mode, so these are test payments.' : ''}</p>
	</div>
	<div class="head-actions">
		{#if orders.length}<button class="btn" onclick={exportCsv}>Export CSV</button>{/if}
		<button class="btn" onclick={() => load(true)} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh'}</button>
	</div>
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
	<div class="toolbar">
		<input class="search" type="search" placeholder="Search orders, customers, products" aria-label="Search orders" bind:value={query} />
		<div class="chips" role="group" aria-label="Filter by status">
			{#each filters as [id, label] (id)}
				<button class="chip" class:active={filter === id} aria-pressed={filter === id} onclick={() => (filter = id)}>
					{label} <span>{counts[id]}</span>
				</button>
			{/each}
		</div>
	</div>

	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					<th>Order</th>
					<th>Date</th>
					<th>Customer</th>
					<th>Items</th>
					<th>Delivery</th>
					<th>Status</th>
					<th class="num">Total</th>
				</tr>
			</thead>
			<tbody>
				{#each shown as o (o.id)}
					<tr class="row" class:open={open === o.id}>
						<td>
							<button class="order-id" aria-expanded={open === o.id} onclick={() => toggle(o)}>
								<span class="chev" aria-hidden="true">›</span>{o.id}
							</button>
						</td>
						<td class="nowrap">{date(o.placedAt)}</td>
						<td>
							<span class="cust">{o.address.firstName} {o.address.lastName}</span>
							<span class="muted small">{o.email}</span>
						</td>
						<td>{itemCount(o) || '—'}</td>
						<td class="muted">{shippingMethods[o.shipping]?.label ?? o.shipping}</td>
						<td><span class="pill {pillClass(o.status)}">{o.status === 'Processing' ? 'To ship' : o.status}</span></td>
						<td class="num strong">{money(o.total)}</td>
					</tr>
					{#if open === o.id}
						<tr class="details">
							<td colspan="7">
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

										{#if o.paymentIntentId}
											<div class="fulfil">
												<p class="label">Fulfilment</p>
												<div class="fulfil-row">
													<select aria-label="Order status" bind:value={editStatus}>
														<option value="Processing">To ship</option>
														<option value="Shipped">Shipped</option>
														<option value="Delivered">Delivered</option>
													</select>
													<input aria-label="Tracking number or link" placeholder="Tracking number or link (optional)" bind:value={editTracking} />
												</div>
												<div class="fulfil-row">
													<button class="btn primary small" onclick={() => saveStatus(o)} disabled={saving}>{saving ? 'Saving…' : 'Save status'}</button>
													{#if o.status === 'Shipped'}<a class="btn small" href={shippedEmail(o)}>Email “it’s shipped”</a>{/if}
												</div>
												{#if saveMsg}<p class="small" role="status">{saveMsg}</p>{/if}
											</div>
										{/if}
										{#if stripeLink(o)}
											<a class="btn small" href={stripeLink(o)} target="_blank" rel="noopener noreferrer">View payment in Stripe ↗</a>
										{/if}
									</div>
								</div>
							</td>
						</tr>
					{/if}
				{:else}
					<tr><td colspan="7" class="muted">No orders match.</td></tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="hint">Refunds and receipts are handled in your Stripe dashboard.</p>
{/if}

<style>
	.head-actions {
		display: flex;
		gap: 10px;
	}

	.toolbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 16px;
	}

	.search {
		max-width: 360px;
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.chip {
		padding: 7px 14px;
		border: 1px solid #dcd8d3;
		border-radius: 999px;
		background: var(--white);
		font-size: 14px;
	}

	.chip span {
		margin-left: 4px;
		color: var(--text-muted);
	}

	.chip.active {
		border-color: var(--ink);
		background: var(--ink);
		color: var(--white);
	}

	.chip.active span {
		color: #c9c5c0;
	}

	.fulfil {
		display: grid;
		gap: 10px;
		margin-top: 20px;
		padding-top: 16px;
		border-top: 1px solid #ebe7e2;
	}

	.fulfil .label {
		margin: 0;
	}

	.fulfil-row {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.fulfil-row select {
		width: auto;
	}

	.fulfil-row input {
		flex: 1;
		min-width: 180px;
	}

	.fulfil-row .btn {
		margin-top: 0 !important;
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
