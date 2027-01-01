<!-- Customers who have placed a paid order, built from the orders in Stripe. -->
<script lang="ts">
	import { admin } from '#lib/admin.svelte.ts';
	import type { Order } from '#lib/orders.svelte.ts';
	import { money } from '#lib/components/cart/format.ts';
	import { downloadCsv } from '../csv.ts';

	type Customer = {
		email: string;
		name: string;
		phone: string;
		location: string;
		orders: Order[];
		spent: number;
		first: string;
		last: string;
	};

	let orders = $state<Order[]>([]);
	let loading = $state(true);
	let error = $state('');
	let query = $state('');
	let sort = $state<'last' | 'spent' | 'orders'>('last');
	let open = $state<string | null>(null);

	admin
		.orders(3650)
		.then((r) => (orders = r.orders))
		.catch((e) => (error = (e as Error).message))
		.finally(() => (loading = false));

	const customers = $derived.by(() => {
		const m = new Map<string, Customer>();
		// Orders arrive newest first, so the first one seen has the latest details.
		for (const o of orders) {
			const email = o.email.toLowerCase();
			if (!email) continue;
			let c = m.get(email);
			if (!c) {
				c = {
					email,
					name: `${o.address.firstName} ${o.address.lastName}`.trim(),
					phone: o.address.phone,
					location: [o.address.city, o.address.country].filter(Boolean).join(', '),
					orders: [],
					spent: 0,
					first: o.placedAt,
					last: o.placedAt
				};
				m.set(email, c);
			}
			c.orders.push(o);
			c.spent += o.total;
			if (o.placedAt < c.first) c.first = o.placedAt;
			if (o.placedAt > c.last) c.last = o.placedAt;
		}
		return [...m.values()];
	});

	const shown = $derived(
		customers
			.filter((c) => {
				const q = query.trim().toLowerCase();
				return !q || `${c.name} ${c.email} ${c.phone} ${c.location}`.toLowerCase().includes(q);
			})
			.sort((a, b) => (sort === 'spent' ? b.spent - a.spent : sort === 'orders' ? b.orders.length - a.orders.length : b.last.localeCompare(a.last)))
	);

	const repeat = $derived(customers.filter((c) => c.orders.length > 1).length);
	const totalSpent = $derived(customers.reduce((n, c) => n + c.spent, 0));

	const date = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

	function exportCsv() {
		downloadCsv(
			`customers-${new Date().toISOString().slice(0, 10)}.csv`,
			['Name', 'Email', 'Phone', 'Location', 'Orders', 'Total spent', 'First order', 'Last order'],
			shown.map((c) => [c.name, c.email, c.phone, c.location, c.orders.length, c.spent.toFixed(2), c.first.slice(0, 10), c.last.slice(0, 10)])
		);
	}
</script>

<div class="page-head">
	<div>
		<h1>Customers</h1>
		<p>Everyone who has placed a paid order.</p>
	</div>
	{#if customers.length}<button class="btn" onclick={exportCsv}>Export CSV</button>{/if}
</div>

{#if error}<p class="notice error" role="alert">{error}</p>{/if}

<ul class="kpis">
	<li><span class="muted">Customers</span><strong>{loading ? '—' : customers.length}</strong></li>
	<li><span class="muted">Ordered more than once</span><strong>{loading ? '—' : repeat}</strong></li>
	<li><span class="muted">Average spend per customer</span><strong>{loading ? '—' : money(customers.length ? totalSpent / customers.length : 0)}</strong></li>
</ul>

{#if loading}
	<p class="muted">Loading customers…</p>
{:else if !customers.length && !error}
	<div class="panel">
		<h2>No customers yet</h2>
		<p class="muted">Customers appear here after their first paid order.</p>
	</div>
{:else if customers.length}
	<div class="toolbar">
		<input class="search" type="search" placeholder="Search by name, email, phone or city" aria-label="Search customers" bind:value={query} />
		<label class="sort">
			Sort by
			<select bind:value={sort}>
				<option value="last">Most recent order</option>
				<option value="spent">Total spent</option>
				<option value="orders">Number of orders</option>
			</select>
		</label>
	</div>

	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					<th>Customer</th>
					<th>Location</th>
					<th class="num">Orders</th>
					<th class="num">Total spent</th>
					<th>Last order</th>
				</tr>
			</thead>
			<tbody>
				{#each shown as c (c.email)}
					<tr class:open={open === c.email}>
						<td>
							<button class="who" aria-expanded={open === c.email} onclick={() => (open = open === c.email ? null : c.email)}>
								<span class="avatar" aria-hidden="true">{(c.name || c.email)[0].toUpperCase()}</span>
								<span>
									<strong>{c.name || '—'}</strong>
									<span class="muted small">{c.email}</span>
								</span>
							</button>
						</td>
						<td class="muted">{c.location || '—'}</td>
						<td class="num">
							{c.orders.length}
							{#if c.orders.length > 1}<span class="pill good">Repeat</span>{/if}
						</td>
						<td class="num strong">{money(c.spent)}</td>
						<td class="muted">{date(c.last)}</td>
					</tr>
					{#if open === c.email}
						<tr class="details">
							<td colspan="5">
								<div class="detail">
									<div class="contact">
										<a class="btn small" href="mailto:{c.email}">Email</a>
										{#if c.phone}<a class="btn small" href="tel:{c.phone}">Call {c.phone}</a>{/if}
										<span class="muted small">Customer since {date(c.first)}</span>
									</div>
									<ul class="history">
										{#each c.orders as o (o.id)}
											<li>
												<span class="strong">{o.id}</span>
												<span class="muted">{date(o.placedAt)}</span>
												<span class="muted">{o.lines.map((l) => `${l.qty}× ${l.name}`).join(', ')}</span>
												<span class="pill {o.status === 'Delivered' ? 'good' : o.status === 'Shipped' ? 'info' : 'warn'}">{o.status === 'Processing' ? 'To ship' : o.status}</span>
												<span class="strong num">{money(o.total)}</span>
											</li>
										{/each}
									</ul>
								</div>
							</td>
						</tr>
					{/if}
				{:else}
					<tr><td colspan="5" class="muted">No customers match.</td></tr>
				{/each}
			</tbody>
		</table>
	</div>
{/if}

<style>
	.kpis {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 12px;
		margin: 0 0 20px;
		padding: 0;
		list-style: none;
	}

	.kpis li {
		display: grid;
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
	}

	.toolbar {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 16px;
	}

	.search {
		max-width: 360px;
	}

	.sort {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 14px;
		color: var(--text-muted);
	}

	.sort select {
		width: auto;
	}

	.num {
		text-align: right;
	}

	.strong {
		font-weight: 600;
	}

	.small {
		font-size: 13px;
	}

	.who {
		display: flex;
		align-items: center;
		gap: 12px;
		text-align: left;
	}

	.who > span:last-child {
		display: grid;
	}

	.who strong {
		font-weight: 500;
	}

	.avatar {
		display: grid;
		place-items: center;
		flex: none;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		background: #f0edf7;
		color: var(--plum);
		font-weight: 600;
	}

	td .pill {
		margin-left: 6px;
	}

	tr.open td,
	.details td {
		background: #faf9f7;
	}

	.detail {
		display: grid;
		gap: 14px;
		padding: 4px 0 8px;
	}

	.contact {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.history {
		display: grid;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.history li {
		display: grid;
		grid-template-columns: 110px 110px 1fr auto 90px;
		align-items: center;
		gap: 12px;
		font-size: 14px;
	}

	@media (max-width: 760px) {
		.kpis {
			grid-template-columns: 1fr;
		}

		.history li {
			grid-template-columns: 1fr auto;
		}
	}
</style>
