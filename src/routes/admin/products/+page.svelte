<script lang="ts">
	import { page } from '$app/state';
	import { admin, type AdminProduct } from '#lib/admin.svelte.ts';
	import { categories, careTypes, sampleCatalog } from '#lib/data/catalog.ts';
	import { money } from '#lib/components/cart/format.ts';
	import { mergeSettings } from '#lib/site.ts';

	let products = $state<AdminProduct[]>([]);
	let loading = $state(true);
	let error = $state('');
	// After saving or deleting, the form comes back here with ?saved= / ?deleted=.
	const saved = page.url.searchParams.get('saved');
	const deleted = page.url.searchParams.get('deleted');
	let notice = $state(saved ? `“${saved}” saved. Changes are live on the store.` : deleted ? `“${deleted}” deleted.` : '');
	let query = $state('');
	let filter = $state<'all' | 'live' | 'hidden' | 'sold-out'>('all');
	let busy = $state<string | null>(null);

	async function load() {
		loading = true;
		error = '';
		try {
			products = await admin.listProducts();
		} catch (e) {
			error = (e as Error).message;
		} finally {
			loading = false;
		}
	}
	load();

	// Which products the homepage shows (chosen in /admin → Homepage), for the "On homepage" tag.
	let onHomepage = $state(new Set<string>());
	admin
		.getSettings()
		.then((saved) => {
			const home = mergeSettings(saved).home;
			onHomepage = new Set([...home.featured.products, ...home.hairCare.products]);
		})
		.catch(() => {});

	// ---------- Shop order (↑ ↓) ----------

	/** Arrows only make sense on the full, unfiltered list. */
	const canReorder = $derived(filter === 'all' && !query.trim());

	async function move(i: number, by: -1 | 1) {
		const j = i + by;
		if (j < 0 || j >= products.length) return;
		const list = [...products];
		[list[i], list[j]] = [list[j], list[i]];
		// Renumber 10, 20, 30… and save only the ones that changed.
		const changed = list.map((p, k) => ({ p, sort: (k + 1) * 10 })).filter(({ p, sort }) => p.sort !== sort);
		for (const { p, sort } of changed) p.sort = sort;
		products = list;
		busy = 'order';
		error = '';
		try {
			await Promise.all(changed.map(({ p, sort }) => admin.updateFields(p.id, { sort })));
		} catch (e) {
			error = (e as Error).message;
			await load();
		} finally {
			busy = null;
		}
	}

	const categoryLabel = (id: string) => categories.find((c) => c.id === id)?.label ?? id;

	const shown = $derived(
		products.filter((p) => {
			if (filter === 'live' && !p.published) return false;
			if (filter === 'hidden' && p.published) return false;
			if (filter === 'sold-out' && p.inStock) return false;
			const q = query.trim().toLowerCase();
			return !q || `${p.name} ${p.id} ${categoryLabel(p.category)}`.toLowerCase().includes(q);
		})
	);

	const counts = $derived({
		all: products.length,
		live: products.filter((p) => p.published).length,
		hidden: products.filter((p) => !p.published).length,
		'sold-out': products.filter((p) => !p.inStock).length
	});

	async function toggle(p: AdminProduct, field: 'published' | 'inStock') {
		busy = p.id;
		error = '';
		try {
			if (field === 'published') await admin.updateFields(p.id, { published: !p.published });
			else await admin.updateFields(p.id, { in_stock: !p.inStock });
			p[field] = !p[field];
		} catch (e) {
			error = (e as Error).message;
		} finally {
			busy = null;
		}
	}

	async function importSamples() {
		busy = 'import';
		error = '';
		try {
			await admin.importSamples(sampleCatalog);
			notice = `${sampleCatalog.length} sample products added. Edit or delete them, and add your own.`;
			await load();
		} catch (e) {
			error = (e as Error).message;
		} finally {
			busy = null;
		}
	}
</script>

<div class="page-head">
	<div>
		<h1>Products</h1>
		<p>{counts.live} live · {counts.hidden} hidden · {counts['sold-out']} sold out</p>
	</div>
	<a class="btn primary" href="/admin/products/new">+ Add product</a>
</div>

{#if notice}<p class="notice" role="status">{notice}</p>{/if}
{#if error}<p class="notice error" role="alert">{error}</p>{/if}

{#if loading}
	<p class="muted">Loading products…</p>
{:else if !products.length}
	<div class="panel empty">
		<h2>No products yet</h2>
		<p class="muted">Add your first product, or start from the {sampleCatalog.length} demo products and edit them.</p>
		<div class="empty-actions">
			<a class="btn primary" href="/admin/products/new">+ Add product</a>
			<button class="btn" onclick={importSamples} disabled={busy === 'import'}>
				{busy === 'import' ? 'Importing…' : 'Import sample products'}
			</button>
		</div>
	</div>
{:else}
	<div class="toolbar">
		<input type="search" placeholder="Search products" aria-label="Search products" bind:value={query} />
		<div class="filters" role="group" aria-label="Filter">
			{#each [['all', 'All'], ['live', 'Live'], ['hidden', 'Hidden'], ['sold-out', 'Sold out']] as const as [id, label] (id)}
				<button class:active={filter === id} aria-pressed={filter === id} onclick={() => (filter = id)}>
					{label} <span>{counts[id]}</span>
				</button>
			{/each}
		</div>
	</div>

	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					<th class="order-col">{#if canReorder}Order{/if}</th>
					<th colspan="2">Product</th>
					<th>Category</th>
					<th>Price</th>
					<th>Stock</th>
					<th>On store</th>
					<th><span class="sr-only">Actions</span></th>
				</tr>
			</thead>
			<tbody>
				{#each shown as p (p.id)}
					<tr class:dim={!p.published}>
						<td class="order-col">
							{#if canReorder}
								{@const i = products.indexOf(p)}
								<span class="arrows">
									<button onclick={() => move(i, -1)} disabled={i === 0 || !!busy} aria-label="Move {p.name} up">↑</button>
									<button onclick={() => move(i, 1)} disabled={i === products.length - 1 || !!busy} aria-label="Move {p.name} down">↓</button>
								</span>
							{/if}
						</td>
						<td class="img-cell"><img class="thumb" src={p.image} alt="" width="44" height="55" loading="lazy" /></td>
						<td>
							<a class="name" href="/admin/products/{p.id}">{p.name}</a>
							<span class="tags">
								{#if onHomepage.has(p.id)}<span class="pill info">On homepage</span>{/if}
								{#if p.badge}<span class="pill">{p.badge}</span>{/if}
							</span>
						</td>
						<td>
							{categoryLabel(p.category)}
							{#if p.careType}<span class="muted sub">{careTypes.find((t) => t.id === p.careType)?.label}</span>{/if}
						</td>
						<td>
							{money(p.price)}
							{#if p.compareAt}<s class="muted">{money(p.compareAt)}</s>{/if}
						</td>
						<td>
							<button class="pill-btn" disabled={busy === p.id} onclick={() => toggle(p, 'inStock')} title="Click to change">
								<span class="pill {p.inStock ? 'good' : 'warn'}">{p.inStock ? 'In stock' : 'Sold out'}</span>
							</button>
						</td>
						<td>
							<button class="pill-btn" disabled={busy === p.id} onclick={() => toggle(p, 'published')} title="Click to change">
								<span class="pill {p.published ? 'good' : 'off'}">{p.published ? 'Live' : 'Hidden'}</span>
							</button>
						</td>
						<td>
							<span class="actions">
								<a class="btn small" href="/admin/products/{p.id}">Edit</a>
								{#if p.published}<a class="btn small" href="/shop/{p.id}" target="_blank" rel="noopener">View</a>{/if}
							</span>
						</td>
					</tr>
				{:else}
					<tr><td colspan="8" class="muted">No products match.</td></tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="hint">
		Tips: this list is in the same order as your shop. Use the ↑ ↓ arrows to move a product up or down{canReorder ? '' : ' (they appear when “All” is selected and the search is empty)'}.
		Click a Stock or On store tag to switch it. Hidden products stay here but disappear from the shop.
	</p>
{/if}

<style>
	.empty {
		display: grid;
		gap: 10px;
		justify-items: start;
	}

	.empty h2 {
		margin: 0;
	}

	.empty p {
		margin: 0;
	}

	.empty-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 8px;
	}

	.sub {
		display: block;
		font-size: 13px;
	}

	.order-col {
		width: 64px;
		padding-right: 0 !important;
	}

	.arrows {
		display: inline-flex;
		gap: 4px;
	}

	.arrows button {
		display: grid;
		place-items: center;
		width: 26px;
		height: 26px;
		border: 1px solid #dcd8d3;
		border-radius: 8px;
		background: var(--white);
		font-size: 13px;
	}

	.arrows button:hover:not(:disabled) {
		border-color: var(--ink);
	}

	.arrows button:disabled {
		opacity: 0.3;
	}

	.toolbar {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 16px;
	}

	.toolbar input {
		max-width: 320px;
	}

	.filters {
		display: flex;
		gap: 6px;
		padding: 4px;
		border-radius: 999px;
		background: #ebe7e2;
	}

	.filters button {
		padding: 7px 14px;
		border-radius: 999px;
		font-size: 14px;
		color: var(--text-muted);
	}

	.filters button span {
		margin-left: 4px;
		font-size: 12px;
		opacity: 0.7;
	}

	.filters button.active {
		background: var(--ink);
		color: var(--lime);
	}

	.img-cell {
		width: 60px;
		padding-right: 0;
	}

	.name {
		font-weight: 500;
		color: var(--text-dark);
		text-decoration: none;
	}

	.name:hover {
		text-decoration: underline;
	}

	.tags {
		display: flex;
		gap: 6px;
		margin-top: 4px;
	}

	.tags:empty {
		display: none;
	}

	s {
		margin-left: 6px;
		font-size: 13px;
	}

	tr.dim td:not(:nth-last-child(-n + 2)) {
		opacity: 0.55;
	}

	.pill-btn {
		padding: 0;
		border-radius: 999px;
	}

	.pill-btn:hover .pill {
		box-shadow: 0 0 0 1px currentColor;
	}

	.actions {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
	}

	.hint {
		margin-top: 12px;
	}
</style>
