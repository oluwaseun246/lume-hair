<script lang="ts">
	import { page } from '$app/state';
	import ProductGridSection from './ProductGridSection.svelte';
	import type { Product } from './ProductCard.svelte';
	import type { CatalogItem } from '#lib/data/catalog.ts';
	import { site } from '#lib/site.ts';

	/** The 4 products chosen in /admin → Homepage; if none are chosen, a sensible default. */
	const products = $derived.by<Product[]>(() => {
		const catalog = (page.data.catalog ?? []) as CatalogItem[];
		const chosen = site.home.featured.products.map((id) => catalog.find((p) => p.id === id)).filter((p) => !!p);
		const list = chosen.length ? chosen : catalog.filter((p) => p.featured);
		return list.slice(0, 4).map((p) => ({ id: p.id, name: p.name, price: p.price, compareAt: p.compareAt, badge: p.badge, image: p.image, href: `/shop/${p.id}` }));
	});
</script>

<ProductGridSection
	id="collections"
	eyebrow={site.home.featured.eyebrow}
	title={site.home.featured.title}
	description={site.home.featured.description}
	items={products}
/>
