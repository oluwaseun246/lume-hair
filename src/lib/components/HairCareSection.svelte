<script lang="ts">
	import ProductGridSection from './ProductGridSection.svelte';
	import type { Product } from './ProductCard.svelte';
	import arganOilImg from '#lib/assets/argan_oil_img.webp';
	import shampooImg from '#lib/assets/shampoo_img.webp';
	import heatGuardImg from '#lib/assets/heat_guard_img.webp';
	import edgeImg from '#lib/assets/edge_img.webp';

	const products: Product[] = [
		{ name: 'Lumé Hair Argan Oil Elixir', price: 28, image: arganOilImg, href: '/shop/argan-oil-elixir' },
		{ name: 'Lumé Hair Moisturizing Shampoo', price: 22, image: shampooImg, href: '/shop/moisturizing-shampoo' },
		{ name: 'Lumé Hair Heat Guard Spray', price: 18, image: heatGuardImg, href: '/shop/heat-guard-spray' },
		{ name: 'Lumé Hair Grow Edge Stimulator', price: 32, image: edgeImg, href: '/shop/grow-edge-stimulator' }
	];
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
