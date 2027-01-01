<script lang="ts">
	import ProductGridSection from './ProductGridSection.svelte';
	import type { Product } from './ProductCard.svelte';
	import brazilianImg from '#lib/assets/brazilian_img.webp';
	import waterWaveImg from '#lib/assets/wave_mg.webp';
	import gluelessImg from '#lib/assets/glueless_mg.webp';
	import gingerImg from '#lib/assets/lace_mg.webp';

	const products: Product[] = [
		{ name: 'Brazilian Body Wave 24"', price: 189, image: brazilianImg, href: '/shop/brazilian-body-wave' },
		{ name: 'Water Wave HD Lace', price: 145, image: waterWaveImg, href: '/shop/water-wave-hd-lace' },
		{ name: 'Glueless Body Wave Wig', price: 338, image: gluelessImg, href: '/shop/glueless-body-wave' },
		{ name: 'Ginger Straight Lace Wig', price: 272, image: gingerImg, href: '/shop/ginger-straight-lace' }
	];
</script>

<ProductGridSection
	id="collections"
	eyebrow="Featured Collection"
	title="Find Your Perfect Wig"
	description="Premium human hair wigs crafted for confidence, comfort, and everyday luxury. Discover styles that look natural"
	items={products}
/>
