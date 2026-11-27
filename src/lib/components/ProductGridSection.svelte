<!--
	Section heading + 4-up card grid + optional CTA.
	Used by Featured Collection, Shop by Collection and Hair Care.
-->
<script lang="ts">
	import SectionHeading from './SectionHeading.svelte';
	import ProductCard, { type Product } from './ProductCard.svelte';
	import Button from './Button.svelte';

	type Props = {
		id: string;
		eyebrow?: string;
		title: string;
		description?: string;
		descriptionWidth?: string;
		items: Product[];
		ctaLabel?: string;
		ctaHref?: string;
	};

	let {
		id,
		eyebrow,
		title,
		description,
		descriptionWidth,
		items,
		ctaLabel,
		ctaHref = '#'
	}: Props = $props();
</script>

<section class="product-section" {id} aria-labelledby="{id}-title">
	<SectionHeading id="{id}-title" {eyebrow} {title} {description} {descriptionWidth} />

	<ul class="card-grid">
		{#each items as item (item.href)}
			<li><ProductCard product={item} /></li>
		{/each}
	</ul>

	{#if ctaLabel}
		<div class="more">
			<Button href={ctaHref} size="lg">{ctaLabel}</Button>
		</div>
	{/if}
</section>

<style>
	.product-section {
		background: var(--paper);
		padding: var(--section-y) var(--section-x);
	}

	.more {
		display: flex;
		justify-content: center;
		margin-top: clamp(32px, 3.6vw, 54px);
	}
</style>
