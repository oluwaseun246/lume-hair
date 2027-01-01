<script lang="ts">
	import type { CatalogItem } from '#lib/data/catalog.ts';
	import { page } from '$app/state';
	import { site } from '#lib/site.ts';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import PageHero from '#lib/components/PageHero.svelte';
	import SectionHeading from '#lib/components/SectionHeading.svelte';
	import ProductCard from '#lib/components/ProductCard.svelte';
	import CollectionCard from '#lib/components/CollectionCard.svelte';
	import Button from '#lib/components/Button.svelte';
	import type { PageProps } from './$types';

	/** Live products (from the database, or the demo set): see src/routes/+layout.server.ts. */
	const catalog = $derived<CatalogItem[]>(page.data.catalog ?? []);

	let { data }: PageProps = $props();
	const c = $derived(data.collection);

	const countFor = (id: string) => catalog.filter((p) => p.texture === id).length;
</script>

<svelte:head>
	<title>{c.name} Collection — {site.name}</title>
	<meta name="description" content={c.description} />
</svelte:head>

<Header />

<main>
	<PageHero
		title={c.name}
		description={c.description}
		image={c.image}
		crumbs={[
			{ label: 'Home', href: '/' },
			{ label: 'Collections', href: '/collections' },
			{ label: c.name }
		]}
	/>

	<!-- Products -->
	<section class="products" aria-labelledby="products-title">
		<div class="products-head">
			<SectionHeading
				id="products-title"
				align="left"
				eyebrow="The Collection"
				title="Shop {c.name}"
			/>
			<a class="view-all" href="/shop?texture={c.id}">
				View in shop
				<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
					<path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
				</svg>
			</a>
		</div>

		{#if data.products.length}
			<ul class="card-grid">
				{#each data.products as item (item.id)}
					<li><ProductCard product={{ ...item, href: `/shop/${item.id}` }} /></li>
				{/each}
			</ul>
		{:else}
			<p class="empty">New pieces are on the way. Check back soon.</p>
		{/if}
	</section>

	<!-- Story: image + highlights + care -->
	<section class="story" aria-labelledby="story-title">
		<div class="story-media">
			<img src={c.image} alt="" loading="lazy" decoding="async" />
		</div>

		<div class="story-copy">
			<SectionHeading
				id="story-title"
				align="left"
				size="lg"
				eyebrow="Why You'll Love It"
				title={c.tagline}
			/>

			<ul class="highlights">
				{#each c.highlights as h (h.title)}
					<li>
						<h3>{h.title}</h3>
						<p>{h.text}</p>
					</li>
				{/each}
			</ul>

			<div class="care">
				<h3>Care tips</h3>
				<ol>
					{#each c.care as tip, i (i)}
						<li>{tip}</li>
					{/each}
				</ol>
			</div>

			<Button href="/shop?texture={c.id}" size="lg">Shop {c.name}</Button>
		</div>
	</section>

	<!-- Other collections -->
	<section class="others" aria-labelledby="others-title">
		<SectionHeading id="others-title" eyebrow="Keep Exploring" title="Other Collections" />
		<ul class="others-grid">
			{#each data.others as o (o.id)}
				<li><CollectionCard collection={o} count={countFor(o.id)} /></li>
			{/each}
		</ul>
	</section>
</main>

<Footer />

<style>
	.products,
	.story,
	.others {
		color: var(--text-dark);
		padding: var(--section-y) var(--section-x);
	}

	.products,
	.others {
		background: var(--paper);
	}

	/* ---------- Products ---------- */

	.products-head {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 24px;
	}

	.view-all {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		flex: none;
		padding-bottom: 6px;
		font-family: var(--font-ui);
		font-size: 16px;
		border-bottom: 1px solid currentColor;
		transition:
			gap 0.3s var(--ease-out),
			color 0.2s;
	}

	.view-all:hover {
		gap: 12px;
		color: var(--accent);
	}

	.empty {
		margin: 40px 0 0;
		color: var(--text-muted);
	}

	/* ---------- Story ---------- */

	.story {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: clamp(40px, 6vw, 96px);
		align-items: center;
		background: #f7f5f2;
	}

	.story-media {
		aspect-ratio: 4 / 5;
		overflow: hidden;
		background: #e6e1dc;
	}

	.story-media img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.highlights {
		display: grid;
		gap: 20px;
		margin: clamp(28px, 3vw, 40px) 0 0;
		padding: 0;
		list-style: none;
	}

	.highlights li {
		padding-left: 20px;
		border-left: 2px solid var(--accent);
	}

	.highlights h3,
	.care h3 {
		margin: 0;
		font-family: var(--font-ui);
		font-size: 17px;
		font-weight: 500;
	}

	.highlights p {
		margin: 4px 0 0;
		font-size: 17px;
		line-height: 1.45;
		color: var(--text-muted);
	}

	.care {
		margin: clamp(28px, 3vw, 40px) 0 clamp(28px, 3vw, 40px);
		padding: 24px;
		background: var(--white);
	}

	.care h3 {
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.care ol {
		display: grid;
		gap: 10px;
		margin: 14px 0 0;
		padding: 0;
		list-style: none;
		counter-reset: tip;
	}

	.care li {
		display: flex;
		gap: 14px;
		font-size: 16px;
		line-height: 1.45;
		counter-increment: tip;
	}

	.care li::before {
		content: counter(tip, decimal-leading-zero);
		flex: none;
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 600;
		line-height: 1.8;
		color: var(--accent);
	}

	/* ---------- Others ---------- */

	.others-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		grid-auto-rows: clamp(320px, 30vw, 440px);
		gap: 8px;
		margin: clamp(40px, 4.8vw, 72px) 0 0;
		padding: 0;
		list-style: none;
	}

	/* ---------- Responsive ---------- */

	@media (max-width: 960px) {
		.story {
			grid-template-columns: 1fr;
		}

		.story-media {
			aspect-ratio: 4 / 3;
		}

		.others-grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (max-width: 640px) {
		.products-head {
			flex-direction: column;
			align-items: flex-start;
		}

		.others-grid {
			grid-auto-rows: 300px;
		}
	}
</style>
