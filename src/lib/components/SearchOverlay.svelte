<!--
	Search panel dropping from the top. Mounted once in the root layout; open with ui.openSearch().
	Live results as you type; Enter goes to the full results on /shop?q=…
-->
<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { ui } from '#lib/ui.svelte.ts';
	import { searchCatalog, searchCollections, collections, categories } from '#lib/data/catalog.ts';
	import { money } from './cart/format.ts';

	let dialog = $state<HTMLDialogElement>();
	let input = $state<HTMLInputElement>();
	let query = $state('');

	const popular = ['Body wave', 'Glueless', 'Curly', 'HD lace', 'Bundles', 'Argan oil'];

	const q = $derived(query.trim());
	const products = $derived(q ? searchCatalog(q, page.data.catalog ?? []) : []);
	const matchedCollections = $derived(searchCollections(q));

	$effect(() => {
		if (!dialog) return;
		if (ui.searchOpen && !dialog.open) {
			dialog.showModal();
			input?.focus();
			input?.select();
		} else if (!ui.searchOpen && dialog.open) {
			dialog.close();
		}
	});

	function submit(e: SubmitEvent) {
		e.preventDefault();
		if (!q) return;
		ui.searchOpen = false;
		goto(`/shop?q=${encodeURIComponent(q)}`);
	}

	const categoryLabel = (id: string) => categories.find((c) => c.id === id)?.label ?? '';
</script>

<dialog
	class="search"
	bind:this={dialog}
	aria-label="Search"
	onclose={() => (ui.searchOpen = false)}
	onclick={(e) => e.target === dialog && (ui.searchOpen = false)}
>
	<div class="panel">
		<form class="bar" role="search" onsubmit={submit}>
			<svg class="icon" width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
				<circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" stroke-width="1.6" />
				<path d="M15 15l4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
			</svg>
			<label class="sr-only" for="site-search">Search products</label>
			<input
				id="site-search"
				bind:this={input}
				bind:value={query}
				type="search"
				placeholder="Search wigs, textures, care…"
				autocomplete="off"
				enterkeyhint="search"
			/>
			{#if query}
				<button type="button" class="clear" onclick={() => { query = ''; input?.focus(); }}>Clear</button>
			{/if}
			<button type="button" class="close" aria-label="Close search" onclick={() => (ui.searchOpen = false)}>
				<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
					<path d="M3 3l10 10M13 3 3 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
				</svg>
			</button>
		</form>

		<div class="body">
			{#if !q}
				<div class="group">
					<p class="label">Popular searches</p>
					<ul class="chips">
						{#each popular as term (term)}
							<li><button type="button" onclick={() => { query = term; input?.focus(); }}>{term}</button></li>
						{/each}
					</ul>
				</div>
				<div class="group">
					<p class="label">Collections</p>
					<ul class="collections">
						{#each collections as c (c.id)}
							<li>
								<a href="/collections/{c.id}">
									<img src={c.image} alt="" width="56" height="70" loading="lazy" />
									<span>{c.name}</span>
								</a>
							</li>
						{/each}
					</ul>
				</div>
			{:else if products.length || matchedCollections.length}
				<p class="sr-only" aria-live="polite">{products.length} products found</p>

				{#if matchedCollections.length}
					<div class="group">
						<p class="label">Collections</p>
						<ul class="chips">
							{#each matchedCollections as c (c.id)}
								<li><a href="/collections/{c.id}">{c.name} collection</a></li>
							{/each}
						</ul>
					</div>
				{/if}

				{#if products.length}
					<div class="group">
						<p class="label">Products</p>
						<ul class="results">
							{#each products.slice(0, 6) as p (p.id)}
								<li>
									<a href="/shop/{p.id}">
										<img src={p.image} alt="" width="64" height="80" loading="lazy" />
										<span class="r-text">
											<span class="r-name">{p.name}</span>
											<span class="r-cat">{categoryLabel(p.category)}</span>
										</span>
										<span class="r-price">{money(p.price)}</span>
									</a>
								</li>
							{/each}
						</ul>
						<a class="all" href="/shop?q={encodeURIComponent(q)}">
							See all {products.length} {products.length === 1 ? 'result' : 'results'} →
						</a>
					</div>
				{/if}
			{:else}
				<div class="none" aria-live="polite">
					<p class="none-title">No results for “{q}”</p>
					<p>Try a texture like “curly” or “straight”, or browse the <a href="/shop">full shop</a>.</p>
				</div>
			{/if}
		</div>
	</div>
</dialog>

<style>
	.search {
		margin: 0 auto auto;
		width: 100%;
		max-width: none;
		max-height: min(86vh, 720px);
		padding: 0;
		border: 0;
		background: var(--paper);
		color: var(--text-dark);
		font-family: var(--font);
	}

	.search[open] {
		animation: drop 0.35s var(--ease-out);
	}

	.search::backdrop {
		background: rgba(12, 8, 20, 0.5);
		backdrop-filter: blur(2px);
	}

	@keyframes drop {
		from {
			transform: translateY(-24px);
			opacity: 0;
		}
	}

	.panel {
		max-width: 960px;
		margin: 0 auto;
		padding: 20px var(--section-x) 32px;
	}

	.bar {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 8px 0 18px;
		border-bottom: 1.5px solid var(--ink);
	}

	.icon {
		flex: none;
		color: var(--text-muted);
	}

	input {
		flex: 1;
		min-width: 0;
		padding: 8px 0;
		border: 0;
		background: none;
		font-family: var(--font-ui);
		font-size: clamp(20px, 2vw, 26px);
		color: var(--text-dark);
	}

	input:focus {
		outline: none;
	}

	input::-webkit-search-cancel-button {
		display: none;
	}

	.clear {
		font-family: var(--font-ui);
		font-size: 14px;
		color: var(--text-muted);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.close {
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		border-radius: 50%;
		color: var(--text-dark);
	}

	.close:hover {
		background: #f3f1ee;
	}

	.body {
		padding-top: 8px;
	}

	.group {
		margin-top: 24px;
	}

	.label {
		margin: 0 0 12px;
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.chips button,
	.chips a {
		display: block;
		padding: 9px 16px;
		border: 1px solid #dcd8d3;
		border-radius: 999px;
		font-family: var(--font-ui);
		font-size: 15px;
		color: var(--text-dark);
		transition: border-color 0.2s;
	}

	.chips button:hover,
	.chips a:hover {
		border-color: var(--text-dark);
	}

	.collections {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: 12px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.collections a {
		display: flex;
		flex-direction: column;
		gap: 8px;
		font-family: var(--font-ui);
		font-size: 15px;
	}

	.collections img {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		background: #eeeae8;
		transition: opacity 0.2s;
	}

	.collections a:hover img {
		opacity: 0.85;
	}

	.results {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 4px 24px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.results a {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 8px;
		margin: 0 -8px;
		border-radius: 10px;
		transition: background 0.15s;
	}

	.results a:hover {
		background: #f5f3f0;
	}

	.results img {
		flex: none;
		width: 52px;
		height: 64px;
		object-fit: cover;
		background: #eeeae8;
	}

	.r-text {
		flex: 1;
		display: grid;
		gap: 2px;
		min-width: 0;
	}

	.r-name {
		font-family: var(--font-ui);
		font-size: 15px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.r-cat {
		font-size: 14px;
		color: var(--text-muted);
	}

	.r-price {
		font-family: var(--font-ui);
		font-size: 15px;
		font-weight: 600;
		color: var(--accent);
	}

	.all {
		display: inline-block;
		margin-top: 18px;
		font-family: var(--font-ui);
		font-size: 15px;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.all:hover {
		color: var(--accent);
	}

	.none {
		padding: 32px 0 8px;
	}

	.none-title {
		margin: 0 0 6px;
		font-family: var(--font-ui);
		font-size: 20px;
		font-weight: 500;
	}

	.none p {
		color: var(--text-muted);
	}

	.none a {
		color: var(--text-dark);
		text-decoration: underline;
	}

	@media (prefers-reduced-motion: reduce) {
		.search[open] {
			animation: none;
		}
	}

	@media (max-width: 700px) {
		.search {
			height: 100%;
			max-height: none;
		}

		.collections {
			grid-template-columns: repeat(3, 1fr);
		}

		.results {
			grid-template-columns: 1fr;
		}
	}
</style>
