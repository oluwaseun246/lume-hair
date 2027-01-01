<!-- Sales reports, worked out from the paid orders in Stripe. -->
<script lang="ts">
	import { admin } from '#lib/admin.svelte.ts';
	import { shippingMethods, type Order } from '#lib/orders.svelte.ts';
	import { categories, type CatalogItem } from '#lib/data/catalog.ts';
	import { page } from '$app/state';
	import { money } from '#lib/components/cart/format.ts';
	import { downloadCsv } from '../csv.ts';

	const ranges = [
		{ days: 7, label: '7 days' },
		{ days: 30, label: '30 days' },
		{ days: 90, label: '90 days' },
		{ days: 365, label: '12 months' }
	];
	let days = $state(30);

	let all = $state<Order[]>([]);
	let stripeMode = $state<'test' | 'live' | null>(null);
	let loading = $state(true);
	let error = $state('');

	// Two periods' worth, so each number can be compared with the period before.
	$effect(() => {
		const d = days;
		loading = true;
		error = '';
		admin
			.orders(Math.min(d * 2, 730))
			.then((r) => {
				all = r.orders;
				stripeMode = r.stripeMode;
			})
			.catch((e) => (error = (e as Error).message))
			.finally(() => (loading = false));
	});

	const DAY = 86_400_000;
	const now = Date.now();
	const inRange = (o: Order, from: number, to: number) => {
		const t = Date.parse(o.placedAt);
		return t >= from && t < to;
	};
	const current = $derived(all.filter((o) => inRange(o, now - days * DAY, now + DAY)));
	const previous = $derived(all.filter((o) => inRange(o, now - 2 * days * DAY, now - days * DAY)));

	// ---------- Headline numbers ----------

	function summary(list: Order[]) {
		const revenue = list.reduce((n, o) => n + o.total, 0);
		const items = list.reduce((n, o) => n + o.lines.reduce((m, l) => m + l.qty, 0), 0);
		const byEmail = new Map<string, number>();
		for (const o of all) if (o.email) byEmail.set(o.email.toLowerCase(), (byEmail.get(o.email.toLowerCase()) ?? 0) + 1);
		const customers = new Set(list.map((o) => o.email.toLowerCase()).filter(Boolean));
		const returning = [...customers].filter((e) => (byEmail.get(e) ?? 0) > 1).length;
		return {
			revenue,
			orders: list.length,
			aov: list.length ? revenue / list.length : 0,
			items,
			customers: customers.size,
			returningRate: customers.size ? returning / customers.size : 0,
			discounts: list.reduce((n, o) => n + o.discount, 0)
		};
	}
	const cur = $derived(summary(current));
	const prev = $derived(summary(previous));

	const pct = (n: number) => `${Math.round(n * 100)}%`;
	function change(a: number, b: number) {
		if (!b) return a ? { text: 'New', dir: 'up' } : null;
		const c = (a - b) / b;
		if (Math.abs(c) < 0.005) return { text: '0%', dir: 'flat' };
		return { text: `${c > 0 ? '+' : '−'}${Math.abs(Math.round(c * 100))}%`, dir: c > 0 ? 'up' : 'down' };
	}

	const kpis = $derived([
		{ label: 'Revenue', value: money(cur.revenue), change: change(cur.revenue, prev.revenue) },
		{ label: 'Orders', value: String(cur.orders), change: change(cur.orders, prev.orders) },
		{ label: 'Average order', value: money(cur.aov), change: change(cur.aov, prev.aov) },
		{ label: 'Items sold', value: String(cur.items), change: change(cur.items, prev.items) },
		{ label: 'Customers', value: String(cur.customers), change: change(cur.customers, prev.customers) },
		{ label: 'Returning customers', value: pct(cur.returningRate), change: null },
		{ label: 'Discounts given', value: money(cur.discounts), change: null }
	]);

	// ---------- Sales over time ----------

	type Bucket = { label: string; long: string; revenue: number; orders: number };
	const buckets = $derived.by<Bucket[]>(() => {
		const out: Bucket[] = [];
		const start = new Date(now - (days - 1) * DAY);
		start.setHours(0, 0, 0, 0);
		const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en-US', o);
		if (days <= 30) {
			for (let i = 0; i < days; i++) {
				const d = new Date(start.getTime() + i * DAY);
				out.push({ label: fmt(d, days <= 7 ? { weekday: 'short' } : { day: 'numeric' }), long: fmt(d, { weekday: 'short', month: 'short', day: 'numeric' }), revenue: 0, orders: 0 });
			}
			for (const o of current) {
				const i = Math.floor((new Date(o.placedAt).setHours(0, 0, 0, 0) - start.getTime()) / DAY);
				if (out[i]) {
					out[i].revenue += o.total;
					out[i].orders++;
				}
			}
		} else if (days <= 90) {
			const weeks = Math.ceil(days / 7);
			for (let i = 0; i < weeks; i++) {
				const d = new Date(start.getTime() + i * 7 * DAY);
				out.push({ label: fmt(d, { month: 'short', day: 'numeric' }), long: `Week of ${fmt(d, { month: 'short', day: 'numeric' })}`, revenue: 0, orders: 0 });
			}
			for (const o of current) {
				const i = Math.floor((Date.parse(o.placedAt) - start.getTime()) / (7 * DAY));
				if (out[i]) {
					out[i].revenue += o.total;
					out[i].orders++;
				}
			}
		} else {
			const first = new Date();
			first.setDate(1);
			first.setMonth(first.getMonth() - 11);
			for (let i = 0; i < 12; i++) {
				const d = new Date(first.getFullYear(), first.getMonth() + i, 1);
				out.push({ label: fmt(d, { month: 'short' }), long: fmt(d, { month: 'long', year: 'numeric' }), revenue: 0, orders: 0 });
			}
			for (const o of current) {
				const d = new Date(o.placedAt);
				const i = (d.getFullYear() - first.getFullYear()) * 12 + d.getMonth() - first.getMonth();
				if (out[i]) {
					out[i].revenue += o.total;
					out[i].orders++;
				}
			}
		}
		return out;
	});
	const maxRevenue = $derived(Math.max(...buckets.map((b) => b.revenue), 0));
	/** A round number just above the top bar, for the scale. */
	const scaleTop = $derived.by(() => {
		if (!maxRevenue) return 100;
		const step = 10 ** Math.floor(Math.log10(maxRevenue));
		return Math.ceil(maxRevenue / step) * step;
	});
	// Label every bar when there are few; otherwise every few.
	const labelEvery = $derived(buckets.length <= 14 ? 1 : buckets.length <= 31 ? 5 : 2);
	let hover = $state<number | null>(null);
	let showTable = $state(false);

	// ---------- Breakdowns ----------

	const catalog = $derived<CatalogItem[]>(page.data.catalog ?? []);

	const topProducts = $derived.by(() => {
		const m = new Map<string, { name: string; image: string; qty: number; revenue: number }>();
		for (const o of current)
			for (const l of o.lines) {
				const r = m.get(l.id) ?? { name: l.name, image: l.image, qty: 0, revenue: 0 };
				r.qty += l.qty;
				r.revenue += l.price * l.qty;
				m.set(l.id, r);
			}
		return [...m.entries()].map(([id, r]) => ({ id, ...r })).sort((a, b) => b.revenue - a.revenue);
	});

	const byCategory = $derived.by(() => {
		const m = new Map<string, number>();
		for (const o of current)
			for (const l of o.lines) {
				const cat = catalog.find((c) => c.id === l.id)?.category;
				const label = categories.find((c) => c.id === cat)?.label ?? 'Other';
				m.set(label, (m.get(label) ?? 0) + l.price * l.qty);
			}
		return [...m.entries()].map(([label, revenue]) => ({ label, revenue })).sort((a, b) => b.revenue - a.revenue);
	});

	function countBy(key: (o: Order) => string) {
		const m = new Map<string, { count: number; revenue: number }>();
		for (const o of current) {
			const k = key(o);
			if (!k) continue;
			const r = m.get(k) ?? { count: 0, revenue: 0 };
			r.count++;
			r.revenue += o.total;
			m.set(k, r);
		}
		return [...m.entries()].map(([label, r]) => ({ label, ...r })).sort((a, b) => b.count - a.count);
	}
	const byCountry = $derived(countBy((o) => o.address.country || 'Unknown'));
	const byDelivery = $derived(countBy((o) => shippingMethods[o.shipping]?.label ?? o.shipping));
	const byPromo = $derived(countBy((o) => o.promo ?? ''));

	const share = (n: number, total: number) => (total ? Math.max((n / total) * 100, 1) : 0);

	function exportCsv() {
		downloadCsv(
			`sales-${days}-days-${new Date().toISOString().slice(0, 10)}.csv`,
			['Period', 'Orders', 'Revenue'],
			buckets.map((b) => [b.long, b.orders, b.revenue.toFixed(2)])
		);
	}
</script>

<div class="page-head">
	<div>
		<h1>Reports</h1>
		<p>Sales from paid orders{stripeMode === 'test' ? ' (Stripe test mode: test payments only)' : ''}. Compared with the {days === 365 ? '12 months' : `${days} days`} before.</p>
	</div>
	<div class="head-actions">
		<div class="chips" role="group" aria-label="Date range">
			{#each ranges as r (r.days)}
				<button class="chip" class:active={days === r.days} aria-pressed={days === r.days} onclick={() => (days = r.days)}>{r.label}</button>
			{/each}
		</div>
	</div>
</div>

{#if error}<p class="notice error" role="alert">{error}</p>{/if}
{#if stripeMode === null && !loading && !error}
	<p class="notice info">Stripe isn't connected yet, so there are no sales to report.</p>
{/if}

<ul class="kpis" aria-busy={loading}>
	{#each kpis as k (k.label)}
		<li>
			<span class="muted">{k.label}</span>
			<strong>{loading ? '—' : k.value}</strong>
			{#if !loading && k.change}
				<span class="change {k.change.dir}">
					<span aria-hidden="true">{k.change.dir === 'up' ? '↑' : k.change.dir === 'down' ? '↓' : '→'}</span>
					{k.change.text} <span class="muted">vs before</span>
				</span>
			{/if}
		</li>
	{/each}
</ul>

<section class="panel">
	<div class="panel-head">
		<div>
			<h2>Revenue</h2>
			<p class="muted small">{days <= 30 ? 'Per day' : days <= 90 ? 'Per week' : 'Per month'} · {money(cur.revenue)} total</p>
		</div>
		<div class="head-actions">
			<button class="btn small" onclick={() => (showTable = !showTable)} aria-pressed={showTable}>{showTable ? 'Show chart' : 'Show as table'}</button>
			<button class="btn small" onclick={exportCsv} disabled={loading}>Export CSV</button>
		</div>
	</div>

	{#if loading}
		<div class="chart-empty muted">Loading…</div>
	{:else if showTable}
		<div class="table-wrap flat">
			<table>
				<thead><tr><th>Period</th><th class="num">Orders</th><th class="num">Revenue</th></tr></thead>
				<tbody>
					{#each buckets as b (b.long)}
						<tr><td>{b.long}</td><td class="num">{b.orders}</td><td class="num">{money(b.revenue)}</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
	{:else if !maxRevenue}
		<div class="chart-empty muted">No sales in this period yet.</div>
	{:else}
		<div class="chart" role="img" aria-label="Revenue {days <= 30 ? 'per day' : days <= 90 ? 'per week' : 'per month'}, {money(cur.revenue)} in total. Use “Show as table” for the numbers.">
			<div class="y-axis" aria-hidden="true">
				<span>{money(scaleTop)}</span>
				<span>{money(scaleTop / 2)}</span>
				<span>$0</span>
			</div>
			<div class="plot" onmouseleave={() => (hover = null)} role="presentation">
				<div class="grid" aria-hidden="true"><span></span><span></span><span></span></div>
				<div class="bars" style:--n={buckets.length}>
					{#each buckets as b, i (b.long)}
						<div class="col" role="presentation" onmouseenter={() => (hover = i)} class:dim={hover !== null && hover !== i}>
							<div class="bar" style:height="{(b.revenue / scaleTop) * 100}%" class:zero={!b.revenue}></div>
							{#if hover === i}
								<div class="tip" class:left={i > buckets.length / 2}>
									<strong>{b.long}</strong>
									<span>{money(b.revenue)}</span>
									<span class="muted">{b.orders} {b.orders === 1 ? 'order' : 'orders'}</span>
								</div>
							{/if}
						</div>
					{/each}
				</div>
				<div class="x-axis" aria-hidden="true" style:--n={buckets.length}>
					{#each buckets as b, i (b.long)}
						<span>{i % labelEvery === 0 || buckets.length <= 14 ? b.label : ''}</span>
					{/each}
				</div>
			</div>
		</div>
	{/if}
</section>

<div class="cols">
	<section class="panel">
		<h2>Best-selling products</h2>
		{#if loading}
			<p class="muted">Loading…</p>
		{:else if topProducts.length}
			<div class="table-wrap flat">
				<table>
					<thead><tr><th>Product</th><th class="num">Sold</th><th class="num">Revenue</th><th class="share-col"><span class="sr-only">Share</span></th></tr></thead>
					<tbody>
						{#each topProducts.slice(0, 10) as p (p.id)}
							<tr>
								<td>
									<span class="prod">
										{#if p.image}<img class="thumb" src={p.image} alt="" width="36" height="45" />{/if}
										<a href="/admin/products/{p.id}">{p.name}</a>
									</span>
								</td>
								<td class="num">{p.qty}</td>
								<td class="num strong">{money(p.revenue)}</td>
								<td class="share-col"><span class="meter"><span style:width="{share(p.revenue, topProducts[0].revenue)}%"></span></span></td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<p class="muted">No products sold in this period.</p>
		{/if}
	</section>

	<div class="stack-col">
		<section class="panel">
			<h2>Sales by category</h2>
			{#if byCategory.length}
				<ul class="bars-list">
					{#each byCategory as c (c.label)}
						<li>
							<span class="row"><span>{c.label}</span><strong>{money(c.revenue)}</strong></span>
							<span class="meter"><span style:width="{share(c.revenue, byCategory[0].revenue)}%"></span></span>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="muted">{loading ? 'Loading…' : 'Nothing yet.'}</p>
			{/if}
		</section>

		<section class="panel">
			<h2>Where orders go</h2>
			{#if byCountry.length}
				<ul class="bars-list">
					{#each byCountry.slice(0, 6) as c (c.label)}
						<li>
							<span class="row"><span>{c.label}</span><strong>{c.count} {c.count === 1 ? 'order' : 'orders'}</strong></span>
							<span class="meter"><span style:width="{share(c.count, byCountry[0].count)}%"></span></span>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="muted">{loading ? 'Loading…' : 'Nothing yet.'}</p>
			{/if}
		</section>

		<section class="panel">
			<h2>Delivery & discounts</h2>
			{#if current.length}
				<dl class="facts">
					{#each byDelivery as d (d.label)}
						<div><dt>{d.label}</dt><dd>{d.count} ({pct(d.count / current.length)})</dd></div>
					{/each}
					{#each byPromo as p (p.label)}
						<div><dt>Code <code>{p.label}</code></dt><dd>used {p.count}×</dd></div>
					{:else}
						<div><dt>Discount codes</dt><dd>not used</dd></div>
					{/each}
				</dl>
			{:else}
				<p class="muted">{loading ? 'Loading…' : 'Nothing yet.'}</p>
			{/if}
		</section>
	</div>
</div>

<style>
	.head-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.chips {
		display: flex;
		gap: 6px;
	}

	.chip {
		padding: 7px 14px;
		border: 1px solid #dcd8d3;
		border-radius: 999px;
		background: var(--white);
		font-size: 14px;
	}

	.chip.active {
		border-color: var(--ink);
		background: var(--ink);
		color: var(--white);
	}

	.small {
		font-size: 13px;
	}

	.strong {
		font-weight: 600;
	}

	.num {
		text-align: right;
	}

	/* ---------- KPI tiles ---------- */

	.kpis {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
		gap: 12px;
		margin: 0 0 20px;
		padding: 0;
		list-style: none;
	}

	.kpis li {
		display: grid;
		align-content: start;
		gap: 6px;
		padding: 18px;
		border: 1px solid #ebe7e2;
		border-radius: 16px;
		background: var(--white);
	}

	.kpis .muted {
		font-size: 13px;
	}

	.kpis strong {
		font-size: 24px;
		font-weight: 600;
		letter-spacing: -0.02em;
	}

	.change {
		font-size: 13px;
		font-weight: 500;
	}

	.change.up {
		color: #2f6b12;
	}

	.change.down {
		color: #a33a1d;
	}

	.change .muted {
		font-weight: 400;
		font-size: 12px;
	}

	/* ---------- Revenue chart ---------- */

	.panel-head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 16px;
	}

	.panel-head p {
		margin: 4px 0 0;
	}

	.chart-empty {
		display: grid;
		place-items: center;
		height: 240px;
		border-radius: 12px;
		background: #faf9f7;
	}

	.chart {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 10px;
	}

	.y-axis {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		height: 240px;
		font-size: 12px;
		color: var(--text-muted);
		text-align: right;
		transform: translateY(-0.5em);
	}

	.plot {
		position: relative;
		min-width: 0;
	}

	.grid {
		position: absolute;
		inset: 0 0 auto;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		height: 240px;
		pointer-events: none;
	}

	.grid span {
		border-top: 1px solid #f0ede9;
	}

	.grid span:last-child {
		border-top-color: #d9d5d0;
	}

	.bars {
		position: relative;
		display: grid;
		grid-template-columns: repeat(var(--n), minmax(0, 1fr));
		height: 240px;
	}

	.col {
		position: relative;
		display: flex;
		align-items: flex-end;
		height: 100%;
		padding: 0 1px;
		cursor: default;
	}

	.bar {
		width: 100%;
		max-width: 40px;
		margin: 0 auto;
		border-radius: 4px 4px 0 0;
		background: #3b2a5c;
		transition: opacity 0.15s;
	}

	.bar.zero {
		height: 0 !important;
	}

	.col.dim .bar {
		opacity: 0.35;
	}

	.tip {
		position: absolute;
		bottom: calc(100% - 40px);
		left: 50%;
		z-index: 2;
		display: grid;
		gap: 2px;
		min-width: 140px;
		padding: 10px 12px;
		border: 1px solid #ebe7e2;
		border-radius: 10px;
		background: var(--white);
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
		font-size: 13px;
		white-space: nowrap;
		pointer-events: none;
	}

	.tip.left {
		left: auto;
		right: 50%;
	}

	.x-axis {
		display: grid;
		grid-template-columns: repeat(var(--n), minmax(0, 1fr));
		margin-top: 8px;
		font-size: 12px;
		color: var(--text-muted);
		text-align: center;
	}

	.x-axis span {
		overflow: visible;
		white-space: nowrap;
	}

	/* ---------- Breakdowns ---------- */

	.cols {
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
		gap: 20px;
		align-items: start;
		margin-top: 20px;
	}

	.cols :global(.panel + .panel),
	.stack-col :global(.panel + .panel) {
		margin-top: 0;
	}

	.stack-col {
		display: grid;
		gap: 20px;
	}

	.table-wrap.flat {
		border: 0;
		border-radius: 0;
	}

	.prod {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.prod a {
		color: var(--text-dark);
	}

	.share-col {
		width: 90px;
	}

	.meter {
		display: block;
		height: 6px;
		border-radius: 3px;
		background: #f0ede9;
		overflow: hidden;
	}

	.meter span {
		display: block;
		height: 100%;
		border-radius: 3px;
		background: #3b2a5c;
	}

	.bars-list {
		display: grid;
		gap: 14px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.bars-list .row {
		display: flex;
		justify-content: space-between;
		margin-bottom: 6px;
		font-size: 14px;
	}

	.bars-list strong {
		font-weight: 600;
	}

	.facts {
		display: grid;
		gap: 10px;
		margin: 0;
	}

	.facts div {
		display: flex;
		justify-content: space-between;
		font-size: 14px;
	}

	.facts dt,
	.facts dd {
		margin: 0;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}

	@media (max-width: 1000px) {
		.cols {
			grid-template-columns: 1fr;
		}
	}
</style>
