<script lang="ts">
	import { page } from '$app/state';
	import ProductGridSection from './ProductGridSection.svelte';
	import type { Product } from './ProductCard.svelte';
	import type { CatalogItem } from '#lib/data/catalog.ts';

	/** Products marked “Featured on homepage” in /admin (up to 4). */
	const products = $derived<Product[]>(
		((page.data.catalog ?? []) as CatalogItem[])
			.filter((p) => p.featured).slice(0, 4)
			.map((p) => ({ id: p.id, name: p.name, price: p.price, compareAt: p.compareAt, badge: p.badge, image: p.image, href: `/shop/${p.id}` }))
	);
</script>

<ProductGridSection
	id="collections"
	eyebrow="Featured Collection"
	title="Find Your Perfect Wig"
	description="Premium human hair wigs crafted for confidence, comfort, and everyday luxury. Discover styles that look natural"
	items={products}
/>
