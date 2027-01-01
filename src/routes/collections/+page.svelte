<script lang="ts">
	import type { CatalogItem } from '#lib/data/catalog.ts';
	import { page } from '$app/state';
	import { site } from '#lib/site.ts';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import PageHero from '#lib/components/PageHero.svelte';
	import SectionHeading from '#lib/components/SectionHeading.svelte';
	import CollectionCard from '#lib/components/CollectionCard.svelte';
	import ImageBanner from '#lib/components/ImageBanner.svelte';
	import naturalBeautyBg from '#lib/assets/natural_beauty_bg.webp';
	import { collections } from '#lib/data/catalog.ts';

	/** Live products (from the database, or the demo set): see src/routes/+layout.server.ts. */
	const catalog = $derived<CatalogItem[]>(page.data.catalog ?? []);

	const countFor = (id: string) => catalog.filter((p) => p.texture === id).length;

	// Quick-compare guide: 1–3 scale.
	const guide = [
		{ id: 'straight', volume: 1, maintenance: 1, heat: 3 },
		{ id: 'body-wave', volume: 2, maintenance: 1, heat: 3 },
		{ id: 'water-wave', volume: 3, maintenance: 2, heat: 2 },
		{ id: 'curly', volume: 3, maintenance: 3, heat: 2 },
		{ id: 'kinky-curly', volume: 3, maintenance: 3, heat: 1 }
	];
	const nameOf = (id: string) => collections.find((c) => c.id === id)!.name;
	const levels = ['Low', 'Medium', 'High'];
</script>

<svelte:head>
	<title>Collections — {site.name}</title>
	<meta
		name="description"
		content="Explore {site.name} collections by texture: straight, body wave, water wave, curly and kinky curly human hair."
	/>
</svelte:head>

<Header />

<main>
	<PageHero
		title="Collections"
		description="Every texture, crafted from 100% human hair. Find the look that feels most like you."
		crumbs={[{ label: 'Home', href: '/' }, { label: 'Collections' }]}
	/>

	<section class="collections" aria-labelledby="collections-title">
		<SectionHeading
			id="collections-title"
			eyebrow="Shop by Texture"
			title="Find Your Texture"
			description="From sleek and straight to rich, natural coils, each collection is chosen for movement, softness and a natural finish."
			descriptionWidth="540px"
		/>

		<ul class="mosaic">
			{#each collections as c, i (c.id)}
				<li class:feature={i === 0}>
					<CollectionCard collection={c} count={countFor(c.id)} />
				</li>
			{/each}
		</ul>
	</section>

	<section class="guide" aria-labelledby="guide-title">
		<SectionHeading
			id="guide-title"
			eyebrow="Texture Guide"
			title="Not Sure Which to Choose?"
			description="A quick comparison of volume, upkeep and how well each texture takes heat styling."
			descriptionWidth="480px"
		/>

		<div class="table-wrap">
			<table>
				<thead>
					<tr>
						<th scope="col">Texture</th>
						<th scope="col">Volume</th>
						<th scope="col">Maintenance</th>
						<th scope="col">Heat styling</th>
						<th scope="col"><span class="sr-only">Link</span></th>
					</tr>
				</thead>
				<tbody>
					{#each guide as row (row.id)}
						<tr>
							<th scope="row">{nameOf(row.id)}</th>
							{#each [row.volume, row.maintenance, row.heat] as value, j (j)}
								<td>
									<span class="meter" aria-hidden="true">
										{#each [1, 2, 3] as n (n)}
											<span class:on={n <= value}></span>
										{/each}
									</span>
									<span class="level">{levels[value - 1]}</span>
								</td>
							{/each}
							<td class="link"><a href="/collections/{row.id}">View<span class="sr-only"> {nameOf(row.id)}</span> →</a></td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<ImageBanner
		id="collections-banner"
		image={naturalBeautyBg}
		fallbackColor="#d6a888"
		position="center 30%"
		mobilePosition="50% 20%"
		title="Every Texture, One Standard of Quality"
		description="Browse the full range of wigs, bundles, closures and care in one place."
		ctaLabel="Shop All"
		ctaHref="/shop"
	/>
</main>

<Footer />

<style>
	.collections,
	.guide {
		background: var(--paper);
		color: var(--text-dark);
		padding: var(--section-y) var(--section-x);
	}

	.guide {
		background: #f7f5f2;
	}

	/* Feature tile on the left spanning two rows, 2×2 beside it. */
	.mosaic {
		display: grid;
		grid-template-columns: 1.2fr 1fr 1fr;
		grid-auto-rows: clamp(300px, 26vw, 400px);
		gap: 8px;
		margin: clamp(40px, 4.8vw, 72px) 0 0;
		padding: 0;
		list-style: none;
	}

	.mosaic .feature {
		grid-row: span 2;
	}

	/* ---------- Guide table ---------- */

	.table-wrap {
		max-width: 980px;
		margin: clamp(40px, 4.4vw, 64px) auto 0;
		overflow-x: auto;
	}

	table {
		width: 100%;
		min-width: 620px;
		border-collapse: collapse;
		font-family: var(--font-ui);
		font-size: 15px;
	}

	thead th {
		padding: 0 16px 14px;
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		text-align: left;
		color: var(--text-muted);
	}

	tbody tr {
		border-top: 1px solid #e4e0db;
	}

	tbody th,
	td {
		padding: 20px 16px;
		text-align: left;
	}

	tbody th {
		font-size: 17px;
		font-weight: 500;
	}

	td {
		white-space: nowrap;
	}

	.meter {
		display: inline-flex;
		gap: 4px;
		margin-right: 10px;
		vertical-align: middle;
	}

	.meter span {
		width: 18px;
		height: 6px;
		border-radius: 3px;
		background: #ddd8d2;
	}

	.meter span.on {
		background: var(--ink);
	}

	.level {
		color: var(--text-muted);
	}

	.link {
		text-align: right;
	}

	.link a {
		text-decoration: underline;
		text-underline-offset: 3px;
		transition: color 0.2s;
	}

	.link a:hover {
		color: var(--accent);
	}

	/* ---------- Responsive ---------- */

	@media (max-width: 960px) {
		.mosaic {
			grid-template-columns: 1fr 1fr;
			grid-auto-rows: clamp(280px, 48vw, 380px);
		}

		.mosaic .feature {
			grid-column: span 2;
			grid-row: auto;
		}
	}

	@media (max-width: 560px) {
		.mosaic {
			grid-template-columns: 1fr;
			grid-auto-rows: 360px;
		}

		.mosaic .feature {
			grid-column: auto;
		}
	}
</style>
