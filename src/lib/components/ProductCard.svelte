<script lang="ts" module>
	export type Product = {
		name: string;
		/** Omit for collection/category cards. */
		price?: number;
		/** Original price; shown struck through next to `price`. */
		compareAt?: number;
		/** Small corner label, e.g. "New". */
		badge?: string;
		/** false shows a “Sold out” tag. */
		inStock?: boolean;
		image: string;
		href: string;
		/** Catalogue id; when set, the card shows a wishlist heart. */
		id?: string;
	};
</script>

<script lang="ts">
	import WishlistButton from './WishlistButton.svelte';

	let { product }: { product: Product } = $props();

	const currency = new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
		maximumFractionDigits: 0
	});

	const price = $derived(product.price == null ? null : currency.format(product.price));
	const compareAt = $derived(
		product.compareAt != null && product.price != null && product.compareAt > product.price
			? currency.format(product.compareAt)
			: null
	);
</script>

<div class="card">
	{#if product.id}
		<div class="wish-slot"><WishlistButton id={product.id} name={product.name} /></div>
	{/if}
	<a class="link" href={product.href}>
	<div class="media">
		{#if product.inStock === false}
			<span class="badge sold-out">Sold out</span>
		{:else if product.badge}
			<span class="badge" class:sale={product.badge === 'Sale'}>{product.badge}</span>
		{/if}
		<img src={product.image} alt={product.name} width="351" height="436" loading="lazy" decoding="async" />
	</div>
	<h3 class="name">{product.name}</h3>
	{#if price}
		<p class="price">
			{#if compareAt}
				<span class="sr-only">Sale price</span>
			{/if}
			{price}
			{#if compareAt}
				<s class="was"><span class="sr-only">Was </span>{compareAt}</s>
			{/if}
		</p>
	{/if}
	</a>
</div>

<style>
	.card {
		position: relative;
	}

	.wish-slot {
		position: absolute;
		top: 10px;
		right: 10px;
		z-index: 2;
	}

	.link {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		color: var(--text-dark);
	}

	.media {
		position: relative;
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

	.badge {
		position: absolute;
		top: 12px;
		left: 12px;
		z-index: 1;
		padding: 5px 10px;
		border-radius: 999px;
		background: var(--white);
		font-family: var(--font-ui);
		font-size: 12px;
		font-weight: 500;
		letter-spacing: 0.02em;
		color: var(--text-dark);
	}

	.badge.sold-out {
		background: var(--ink);
		color: var(--white);
	}

	.badge.sale {
		background: var(--accent);
		color: var(--white);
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

	.was {
		margin-left: 8px;
		font-weight: 400;
		color: var(--text-muted);
	}
</style>
