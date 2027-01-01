<script lang="ts">
	import ProductGridSection from './ProductGridSection.svelte';
	import type { Product } from './ProductCard.svelte';
	import { site, siteDefaults } from '#lib/site.ts';

	/** The 4 "Shop by Texture" tiles, edited in /admin → Homepage. */
	const collections: Product[] = site.home.textures.tiles
		.filter((t) => t.name)
		.map((t, i) => ({ name: t.name, image: t.image || siteDefaults.home.textures.tiles[i]?.image || '/samples/placeholder.svg', href: t.link || '/collections' }));
</script>

<ProductGridSection
	id="shop"
	eyebrow={site.home.textures.eyebrow}
	title={site.home.textures.title}
	description={site.home.textures.description}
	descriptionWidth="520px"
	items={collections}
	ctaLabel="View All"
	ctaHref="/collections"
/>
