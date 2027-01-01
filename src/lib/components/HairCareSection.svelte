<script lang="ts">
	import { page } from '$app/state';
	import ProductGridSection from './ProductGridSection.svelte';
	import type { Product } from './ProductCard.svelte';
	import type { CatalogItem } from '#lib/data/catalog.ts';

	/** The first 4 hair care products (order set in /admin). */
	const products = $derived<Product[]>(
		((page.data.catalog ?? []) as CatalogItem[])
			.filter((p) => p.category === 'hair-care').slice(0, 4)
			.map((p) => ({ id: p.id, name: p.name, price: p.price, compareAt: p.compareAt, badge: p.badge, image: p.image, href: `/shop/${p.id}` }))
	);
</script>

<!-- NOTE: the Figma copy for this section repeats "Shop by Texture, Looks" and a smartwatch
     placeholder description; replaced with hair-care copy until final text is provided. -->
<ProductGridSection
	id="hair-care"
	eyebrow="Introduction"
	title="Hair Care Essentials"
	description="Everything you need to nourish, protect, and style your hair, with salon-quality care made for every texture."
	descriptionWidth="500px"
	items={products}
/>
