<script lang="ts">
	import ProductGridSection from './ProductGridSection.svelte';
	import type { Product } from './ProductCard.svelte';
	import straightImg from '#lib/assets/staright_img.webp';
	import weaveImg from '#lib/assets/weave_img.webp';
	import kinkyImg from '#lib/assets/kink_img.webp';
	import curlyImg from '#lib/assets/curly_img.webp';

	const collections: Product[] = [
		{ name: 'Straight Hair', image: straightImg, href: '/collections/straight' },
		{ name: 'Weave Hair', image: weaveImg, href: '/shop?category=bundles' },
		{ name: 'Kinky Curly', image: kinkyImg, href: '/collections/kinky-curly' },
		{ name: 'Curly Hair', image: curlyImg, href: '/collections/curly' }
	];
</script>

<ProductGridSection
	id="shop"
	eyebrow="Shop by Collection"
	title="Shop by Texture, Looks"
	description="Discover premium human hair wigs in a variety of textures, from sleek straight styles to voluminous curls, crafted."
	descriptionWidth="520px"
	items={collections}
	ctaLabel="View All"
	ctaHref="/collections"
/>
