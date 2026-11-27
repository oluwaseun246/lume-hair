<script lang="ts" module>
	export type Product = {
		name: string;
		/** Omit for collection/category cards. */
		price?: number;
		image: string;
		href: string;
	};
</script>

<script lang="ts">
	let { product }: { product: Product } = $props();

	const currency = new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
		maximumFractionDigits: 0
	});

	const price = $derived(product.price == null ? null : currency.format(product.price));
</script>

<a class="card" href={product.href}>
	<div class="media">
		<img src={product.image} alt={product.name} width="351" height="436" loading="lazy" decoding="async" />
	</div>
	<h3 class="name">{product.name}</h3>
	{#if price}
		<p class="price">{price}</p>
	{/if}
</a>

<style>
	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		color: var(--text-dark);
	}

	.media {
		width: 100%;
		aspect-ratio: 351 / 436;
		overflow: hidden;
		background: #eeeae8;
	}

	.media img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.6s var(--ease-out);
	}

	.card:hover img {
		transform: scale(1.04);
	}

	.name {
		margin: clamp(16px, 1.7vw, 26px) 0 0;
		font-family: var(--font-ui);
		font-size: clamp(15px, 1.2vw, 18px);
		font-weight: 400;
		line-height: 1.3;
	}

	.price {
		margin: clamp(10px, 1.2vw, 16px) 0 0;
		font-family: var(--font-ui);
		font-size: clamp(16px, 1.2vw, 18px);
		font-weight: 600;
		color: var(--accent);
	}
</style>
