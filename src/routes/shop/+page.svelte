<!--
	Shop listing. Filters live in the URL (?category=wigs&texture=curly,straight&type=oils-serums&price=under-100&sort=price-asc)
	so header links, shared links and the back button all restore the same view.
-->
<script lang="ts">
	import { site } from '#lib/site.ts';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import PageHero from '#lib/components/PageHero.svelte';
	import ProductCard from '#lib/components/ProductCard.svelte';
	import Button from '#lib/components/Button.svelte';
	import ShopFilters from '#lib/components/shop/ShopFilters.svelte';
	import {

		searchCatalog,
		categories,
		textures,
		careTypes,
		priceRanges,
		sortOptions,
		type CatalogItem,
		type TextureId,
		type CareTypeId,
		type PriceRangeId,
		type SortId
	} from '#lib/data/catalog.ts';

	/** Live products (from the database, or the demo set): see src/routes/+layout.server.ts. */
	const catalog = $derived<CatalogItem[]>(page.data.catalog ?? []);

	const intros: Record<string, string> = {
		all: 'Premium human hair wigs, bundles and care, crafted for natural movement and everyday confidence.',
		wigs: 'Ready-to-wear human hair wigs with HD lace for an undetectable, natural hairline.',
		bundles: 'Soft, full bundles in every texture, double-wefted for volume that lasts.',
		closures: 'Closures and frontals with pre-plucked hairlines for a seamless, versatile install.',
		'hair-care': 'Salon-quality essentials to nourish, protect and style every texture.'
	};

	// ---------- URL state ----------

	const params = $derived(page.url.searchParams);

	const category = $derived(categories.find((c) => c.id === params.get('category')) ?? null);
	const q = $derived((params.get('q') ?? '').trim());
	const selectedTextures = $derived(
		(params.get('texture') ?? '')
			.split(',')
			.filter((t): t is TextureId => textures.some((x) => x.id === t))
	);
	const selectedTypes = $derived(
		(params.get('type') ?? '')
			.split(',')
			.filter((t): t is CareTypeId => careTypes.some((x) => x.id === t))
	);
	const price = $derived(
		priceRanges.find((r) => r.id === params.get('price'))?.id ?? (null as PriceRangeId | null)
	);
	const sort = $derived<SortId>(
		sortOptions.find((s) => s.id === params.get('sort'))?.id ?? 'featured'
	);

	function update(changes: Record<string, string | null>) {
		const url = new URL(page.url.href);
		for (const [key, value] of Object.entries(changes)) {
			if (value) url.searchParams.set(key, value);
			else url.searchParams.delete(key);
		}
		goto(url, { replace: true, reset: false });
	}

	/** Category links drop texture filters, which may not exist in the new category. */
	function categoryHref(id: string | null) {
		const url = new URL(page.url.href);
		url.searchParams.delete('texture');
		url.searchParams.delete('type');
		if (id) url.searchParams.set('category', id);
		else url.searchParams.delete('category');
		return url.search || '?';
	}

	function toggleTexture(id: TextureId) {
		const next = selectedTextures.includes(id)
			? selectedTextures.filter((t) => t !== id)
			: [...selectedTextures, id];
		update({ texture: next.join(',') || null });
	}

	function toggleType(id: CareTypeId) {
		const next = selectedTypes.includes(id) ? selectedTypes.filter((t) => t !== id) : [...selectedTypes, id];
		update({ type: next.join(',') || null });
	}

	function clearFilters() {
		update({ texture: null, type: null, price: null, q: null });
	}

	// ---------- Results ----------

	// Category + search narrow the base set; texture/price filters then apply on top.
	const inCategory = $derived(
		searchCatalog(q, category ? catalog.filter((p) => p.category === category.id) : catalog)
	);

	const textureCounts = $derived(
		inCategory.reduce<Record<string, number>>((acc, p) => {
			if (p.texture) acc[p.texture] = (acc[p.texture] ?? 0) + 1;
			return acc;
		}, {})
	);

	const typeCounts = $derived(
		inCategory.reduce<Record<string, number>>((acc, p) => {
			if (p.careType) acc[p.careType] = (acc[p.careType] ?? 0) + 1;
			return acc;
		}, {})
	);

	const sorters: Record<SortId, ((a: CatalogItem, b: CatalogItem) => number) | null> = {
		featured: null,
		'price-asc': (a, b) => a.price - b.price,
		'price-desc': (a, b) => b.price - a.price,
		name: (a, b) => a.name.localeCompare(b.name)
	};

	const results = $derived.by(() => {
		const range = priceRanges.find((r) => r.id === price);
		const filtered = inCategory.filter(
			(p) =>
				(!selectedTextures.length || (p.texture && selectedTextures.includes(p.texture))) &&
				(!selectedTypes.length || (p.careType && selectedTypes.includes(p.careType))) &&
				(!range || (p.price >= range.min && p.price < range.max))
		);
		const sorter = sorters[sort];
		return sorter ? filtered.toSorted(sorter) : filtered;
	});

	type Chip = { label: string; remove: () => void };
	const chips = $derived<Chip[]>([
		...(q ? [{ label: `“${q}”`, remove: () => update({ q: null }) }] : []),
		...selectedTextures.map((id) => ({
			label: textures.find((t) => t.id === id)!.label,
			remove: () => toggleTexture(id)
		})),
		...selectedTypes.map((id) => ({
			label: careTypes.find((t) => t.id === id)!.label,
			remove: () => toggleType(id)
		})),
		...(price
			? [{ label: priceRanges.find((r) => r.id === price)!.label, remove: () => update({ price: null }) }]
			: [])
	]);

	// ---------- Mobile filter drawer ----------

	let drawer = $state<HTMLDialogElement>();

	$effect(() => {
		// Close the drawer if the viewport grows past the sidebar breakpoint.
		const mq = window.matchMedia('(min-width: 901px)');
		const onChange = () => mq.matches && drawer?.close();
		mq.addEventListener('change', onChange);
		return () => mq.removeEventListener('change', onChange);
	});

	const title = $derived(q ? `Results for “${q}”` : (category?.label ?? 'Shop All'));
	const resultLabel = $derived(`${results.length} ${results.length === 1 ? 'product' : 'products'}`);
</script>

<svelte:head>
	<title>{title} — {site.name}</title>
	<meta name="description" content={intros[category?.id ?? 'all']} />
</svelte:head>

<Header />

<main>
	<PageHero
		{title}
		description={q ? `${resultLabel} matching your search.` : intros[category?.id ?? 'all']}
		crumbs={category
			? [{ label: 'Home', href: '/' }, { label: 'Shop', href: '/shop' }, { label: category.label }]
			: [{ label: 'Home', href: '/' }, { label: 'Shop' }]}
	/>

	<section class="shop" aria-label="Products">
		<!-- Category pills -->
		<nav class="tabs" aria-label="Categories" data-sveltekit-reset="false" data-sveltekit-replacestate>
			<a href={categoryHref(null)} aria-current={category ? undefined : 'page'}>All</a>
			{#each categories as c (c.id)}
				<a href={categoryHref(c.id)} aria-current={category?.id === c.id ? 'page' : undefined}>
					{c.label}
				</a>
			{/each}
		</nav>

		<div class="layout">
			<aside class="sidebar" aria-label="Filters">
				<ShopFilters
					{selectedTextures}
					{price}
					{textureCounts}
					onToggleTexture={toggleTexture}
					{selectedTypes}
					{typeCounts}
					onToggleType={toggleType}
					onPrice={(id) => update({ price: id })}
				/>
			</aside>

			<div class="results">
				<div class="toolbar">
					<button class="filter-btn" onclick={() => drawer?.showModal()}>
						<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
							<path d="M2 4.5h14M4.5 9h9M7 13.5h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
						</svg>
						Filters
						{#if chips.length}<span class="pill-count">{chips.length}</span>{/if}
					</button>

					<p class="count" aria-live="polite">{resultLabel}</p>

					<label class="sort">
						<span>Sort by</span>
						<select value={sort} onchange={(e) => update({ sort: e.currentTarget.value === 'featured' ? null : e.currentTarget.value })}>
							{#each sortOptions as s (s.id)}
								<option value={s.id}>{s.label}</option>
							{/each}
						</select>
					</label>
				</div>

				{#if chips.length}
					<ul class="chips" aria-label="Active filters">
						{#each chips as chip (chip.label)}
							<li>
								<button onclick={chip.remove} aria-label="Remove filter: {chip.label}">
									{chip.label}
									<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
										<path d="M2 2l6 6M8 2 2 8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
									</svg>
								</button>
							</li>
						{/each}
						<li><button class="clear" onclick={clearFilters}>Clear all</button></li>
					</ul>
				{/if}

				{#if results.length}
					<ul class="grid">
						{#each results as item (item.id)}
							<li>
								<ProductCard product={{ ...item, href: `/shop/${item.id}` }} />
							</li>
						{/each}
					</ul>
				{:else}
					<div class="empty">
						<h2>No products match these filters</h2>
						<p>Try removing a filter or browse another category.</p>
						<Button onclick={clearFilters}>Clear filters</Button>
					</div>
				{/if}
			</div>
		</div>
	</section>

	<section class="perks" aria-label="Why shop with us">
		<ul>
			<li>
				<strong>100% Human Hair</strong>
				<span>Ethically sourced, cuticle-aligned hair in every piece.</span>
			</li>
			<li>
				<strong>Free Shipping Over $150</strong>
				<span>Tracked delivery, discreetly packaged.</span>
			</li>
			<li>
				<strong>{site.policies.returnDays}-Day Returns</strong>
				<span>Unworn pieces with the lace uncut can be returned for a full refund.</span>
			</li>
		</ul>
	</section>
</main>

<Footer />

<dialog
	class="drawer"
	bind:this={drawer}
	aria-labelledby="drawer-title"
	onclick={(e) => e.target === drawer && drawer.close()}
>
	<div class="drawer-inner">
		<header class="drawer-head">
			<h2 id="drawer-title">Filters</h2>
			<button class="close" aria-label="Close filters" onclick={() => drawer?.close()}>
				<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
					<path d="M3 3l10 10M13 3 3 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
				</svg>
			</button>
		</header>

		<div class="drawer-body">
			<ShopFilters
				{selectedTextures}
				{price}
				{textureCounts}
				onToggleTexture={toggleTexture}
				{selectedTypes}
				{typeCounts}
				onToggleType={toggleType}
				onPrice={(id) => update({ price: id })}
			/>
		</div>

		<footer class="drawer-foot">
			<button class="clear" onclick={clearFilters} disabled={!chips.length}>Clear all</button>
			<Button onclick={() => drawer?.close()}>Show {resultLabel}</Button>
		</footer>
	</div>
</dialog>

<style>
	.shop {
		background: var(--paper);
		color: var(--text-dark);
		padding: clamp(28px, 3.4vw, 48px) var(--section-x) var(--section-y);
	}

	/* ---------- Category pills ---------- */

	.tabs {
		display: flex;
		gap: 10px;
		margin: 0 calc(var(--section-x) * -1);
		padding: 0 var(--section-x) clamp(24px, 2.8vw, 40px);
		overflow-x: auto;
		scrollbar-width: none;
		border-bottom: 1px solid #ece9e5;
	}

	.tabs::-webkit-scrollbar {
		display: none;
	}

	.tabs a {
		flex: none;
		padding: 10px 20px;
		border: 1px solid #dcd8d3;
		border-radius: 999px;
		font-family: var(--font-ui);
		font-size: 15px;
		white-space: nowrap;
		transition:
			background 0.2s,
			border-color 0.2s,
			color 0.2s;
	}

	.tabs a:hover {
		border-color: var(--text-dark);
	}

	.tabs a[aria-current='page'] {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--lime);
	}

	/* ---------- Layout ---------- */

	.layout {
		display: grid;
		grid-template-columns: 220px 1fr;
		gap: clamp(32px, 4vw, 64px);
		padding-top: clamp(28px, 3vw, 40px);
	}

	.sidebar {
		position: sticky;
		top: 96px;
		align-self: start;
	}

	.toolbar {
		display: flex;
		align-items: center;
		gap: 16px;
		min-height: 44px;
	}

	.count {
		margin: 0;
		font-family: var(--font-ui);
		font-size: 15px;
		color: var(--text-muted);
	}

	.sort {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-left: auto;
		font-family: var(--font-ui);
		font-size: 15px;
		color: var(--text-muted);
	}

	.sort select {
		appearance: none;
		padding: 10px 36px 10px 14px;
		border: 1px solid #dcd8d3;
		border-radius: 999px;
		background: var(--white)
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M3 4.5 6 7.5 9 4.5' fill='none' stroke='%230d0d0f' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")
			no-repeat right 14px center;
		font: inherit;
		color: var(--text-dark);
		cursor: pointer;
	}

	.sort select:focus-visible {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}

	.filter-btn {
		display: none;
		align-items: center;
		gap: 8px;
		padding: 10px 16px;
		border: 1px solid #dcd8d3;
		border-radius: 999px;
		font-family: var(--font-ui);
		font-size: 15px;
		color: var(--text-dark);
	}

	.pill-count {
		display: grid;
		place-items: center;
		min-width: 20px;
		height: 20px;
		padding: 0 6px;
		border-radius: 999px;
		background: var(--ink);
		color: var(--lime);
		font-size: 12px;
	}

	/* ---------- Active filter chips ---------- */

	.chips {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		margin: 16px 0 0;
		padding: 0;
		list-style: none;
	}

	.chips button {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 7px 12px;
		border-radius: 999px;
		background: #f3f1ee;
		font-family: var(--font-ui);
		font-size: 14px;
		color: var(--text-dark);
		transition: background 0.2s;
	}

	.chips button:hover {
		background: #e8e5e1;
	}

	.clear {
		font-family: var(--font-ui);
		font-size: 14px;
		color: var(--text-dark);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.chips .clear {
		background: none;
	}

	.clear:disabled {
		opacity: 0.4;
		cursor: default;
	}

	/* ---------- Grid ---------- */

	.grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: clamp(32px, 3.4vw, 48px) clamp(8px, 1.2vw, 16px);
		margin: clamp(24px, 2.4vw, 32px) 0 0;
		padding: 0;
		list-style: none;
	}

	.grid li {
		animation: fade 0.4s var(--ease-out) both;
	}

	@keyframes fade {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
	}

	.empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
		margin-top: 32px;
		padding: clamp(48px, 7vw, 96px) 24px;
		border: 1px dashed #dcd8d3;
		text-align: center;
	}

	.empty h2 {
		margin: 0;
		font-family: var(--font-ui);
		font-size: clamp(20px, 1.8vw, 26px);
		font-weight: 500;
		letter-spacing: -0.01em;
	}

	.empty p {
		margin: 0 0 12px;
		color: var(--text-muted);
	}

	/* ---------- Perks ---------- */

	.perks {
		background: var(--ink);
		padding: clamp(40px, 5vw, 64px) var(--section-x);
	}

	.perks ul {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: clamp(24px, 3vw, 48px);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.perks li {
		display: grid;
		gap: 8px;
		padding-top: 20px;
		border-top: 1px solid rgba(255, 255, 255, 0.14);
	}

	.perks strong {
		display: flex;
		align-items: center;
		gap: 10px;
		font-family: var(--font-ui);
		font-size: 17px;
		font-weight: 500;
	}

	.perks strong::before {
		content: '';
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--lime);
	}

	.perks span {
		font-size: 16px;
		font-weight: 300;
		line-height: 1.4;
		color: rgba(255, 255, 255, 0.7);
	}

	/* ---------- Mobile drawer ---------- */

	.drawer {
		margin: 0 0 0 auto;
		width: min(380px, 88vw);
		max-width: none;
		height: 100%;
		max-height: none;
		padding: 0;
		border: 0;
		background: var(--paper);
		color: var(--text-dark);
	}

	.drawer[open] {
		animation: slide-in 0.3s var(--ease-out);
	}

	.drawer::backdrop {
		background: rgba(12, 8, 20, 0.5);
		backdrop-filter: blur(2px);
	}

	@keyframes slide-in {
		from {
			transform: translateX(100%);
		}
	}

	.drawer-inner {
		display: flex;
		flex-direction: column;
		height: 100%;
	}

	.drawer-head,
	.drawer-foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20px 24px;
	}

	.drawer-head {
		border-bottom: 1px solid #ece9e5;
	}

	.drawer-head h2 {
		margin: 0;
		font-family: var(--font-ui);
		font-size: 20px;
		font-weight: 500;
	}

	.close {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		color: var(--text-dark);
	}

	.close:hover {
		background: #f3f1ee;
	}

	.drawer-body {
		flex: 1;
		overflow-y: auto;
		padding: 24px;
	}

	.drawer-foot {
		border-top: 1px solid #ece9e5;
	}

	@media (prefers-reduced-motion: reduce) {
		.grid li,
		.drawer[open] {
			animation: none;
		}
	}

	/* ---------- Responsive ---------- */

	@media (max-width: 1100px) {
		.grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (max-width: 900px) {
		.layout {
			grid-template-columns: 1fr;
		}

		.sidebar {
			display: none;
		}

		.filter-btn {
			display: inline-flex;
		}

		.perks ul {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 560px) {
		.toolbar {
			flex-wrap: wrap;
		}

		.count {
			order: 3;
			width: 100%;
		}

		.sort span {
			display: none;
		}
	}
</style>
