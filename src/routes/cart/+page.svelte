<script lang="ts">
	import type { CatalogItem } from '#lib/data/catalog.ts';
	import { page } from '$app/state';
	import { site } from '#lib/site.ts';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import Button from '#lib/components/Button.svelte';
	import ProductGridSection from '#lib/components/ProductGridSection.svelte';
	import CartLineItem from '#lib/components/cart/CartLineItem.svelte';
	import FreeShippingBar from '#lib/components/cart/FreeShippingBar.svelte';
	import { money as fmt } from '#lib/components/cart/format.ts';
	import { cart } from '#lib/cart.svelte.ts';

	/** Live products (from the database, or the demo set): see src/routes/+layout.server.ts. */
	const catalog = $derived<CatalogItem[]>(page.data.catalog ?? []);

	// Suggestions: bestsellers and new pieces not already in the cart.
	const suggestions = $derived(
		catalog
			.filter((p) => p.badge && !cart.lines.some((l) => l.id === p.id))
			.slice(0, 4)
			.map((p) => ({ ...p, href: `/shop/${p.id}` }))
	);

</script>

<svelte:head>
	<title>Your Cart — {site.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Header solid />

<main>
	<section class="cart-page" aria-labelledby="cart-title">
		<header class="head">
			<h1 id="cart-title">Your Cart</h1>
			{#if cart.ready && cart.count}
				<p class="count">{cart.count} {cart.count === 1 ? 'item' : 'items'}</p>
			{/if}
		</header>

		{#if !cart.ready}
			<!-- Saved cart not read yet (first paint / SSR). -->
			<div class="placeholder" aria-hidden="true"></div>
		{:else if cart.lines.length === 0}
			<div class="empty">
				<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
					<path d="M10 16h28l-2.5 22a3 3 0 0 1-3 2.6h-17a3 3 0 0 1-3-2.6L10 16Z M17 16v-3a7 7 0 0 1 14 0v3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
				</svg>
				<h2>Your cart is empty</h2>
				<p>Find your perfect texture and it will be waiting here.</p>
				<Button href="/shop" size="lg">Start Shopping</Button>
			</div>
		{:else}
			<div class="layout">
				<ul class="lines" aria-label="Items in your cart">
					{#each cart.lines as line (line.key)}
						<li class="line"><CartLineItem {line} /></li>
					{/each}
				</ul>

				<aside class="summary" aria-labelledby="summary-title">
					<h2 id="summary-title">Order Summary</h2>

					<FreeShippingBar />

					<dl class="totals">
						<div><dt>Subtotal</dt><dd>{fmt(cart.subtotal)}</dd></div>
						<div><dt>Shipping</dt><dd>{cart.shipping ? fmt(cart.shipping) : 'Free'}</dd></div>
						<div class="grand"><dt>Total</dt><dd>{fmt(cart.total)}</dd></div>
					</dl>
					<p class="tax">Taxes calculated at checkout.</p>

					<a class="checkout" href="/checkout">Checkout</a>

					<a class="continue" href="/shop">Continue shopping</a>
				</aside>
			</div>
		{/if}
	</section>

	{#if cart.ready && suggestions.length}
		<ProductGridSection
			id="suggestions"
			eyebrow="Customer Favourites"
			title={cart.lines.length ? 'Complete Your Look' : 'Popular Right Now'}
			items={suggestions}
		/>
	{/if}
</main>

<Footer />

<style>
	.cart-page {
		background: var(--paper);
		color: var(--text-dark);
		padding: calc(68px + clamp(32px, 4vw, 56px)) var(--section-x) var(--section-y);
	}

	.head {
		display: flex;
		align-items: baseline;
		gap: 16px;
		padding-bottom: clamp(20px, 2.4vw, 32px);
		border-bottom: 1px solid #ece9e5;
	}

	h1 {
		margin: 0;
		font-family: var(--font-ui);
		font-size: clamp(32px, 3.2vw, 48px);
		font-weight: 500;
		letter-spacing: -0.02em;
	}

	.count {
		margin: 0;
		font-family: var(--font-ui);
		color: var(--text-muted);
	}

	.placeholder {
		min-height: 320px;
	}

	/* ---------- Empty ---------- */

	.empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
		padding: clamp(56px, 8vw, 112px) 24px;
		text-align: center;
	}

	.empty svg {
		color: var(--text-muted);
		margin-bottom: 8px;
	}

	.empty h2 {
		margin: 0;
		font-family: var(--font-ui);
		font-size: clamp(22px, 2vw, 28px);
		font-weight: 500;
	}

	.empty p {
		margin: 0 0 16px;
		color: var(--text-muted);
	}

	/* ---------- Layout ---------- */

	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 380px;
		gap: clamp(32px, 4.4vw, 72px);
		align-items: start;
	}

	.lines {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.line {
		padding: 28px 0;
		border-bottom: 1px solid #ece9e5;
	}

	/* ---------- Summary ---------- */

	.summary {
		position: sticky;
		top: 96px;
		margin-top: 28px;
		padding: clamp(24px, 2.4vw, 32px);
		background: #f7f5f2;
	}

	.summary h2 {
		margin: 0 0 20px;
		font-family: var(--font-ui);
		font-size: 20px;
		font-weight: 500;
	}

	.totals {
		margin: 24px 0 0;
		font-family: var(--font-ui);
		font-size: 15px;
	}

	.totals div {
		display: flex;
		justify-content: space-between;
		padding: 10px 0;
	}

	.totals dt {
		color: var(--text-muted);
	}

	.totals dd {
		margin: 0;
	}

	.totals .grand {
		margin-top: 8px;
		padding-top: 16px;
		border-top: 1px solid #e4e0db;
		font-size: 18px;
		font-weight: 600;
	}

	.totals .grand dt {
		color: var(--text-dark);
	}

	.tax {
		margin: 4px 0 0;
		font-size: 13px;
		color: var(--text-muted);
	}

	.checkout {
		display: grid;
		place-items: center;
		width: 100%;
		height: 54px;
		margin-top: 20px;
		border-radius: 999px;
		background: var(--lime);
		color: var(--ink);
		font-size: 17px;
		transition:
			background 0.2s,
			transform 0.2s var(--ease-out);
	}

	.checkout:hover {
		background: var(--lime-hover);
	}

	.checkout:active {
		transform: scale(0.98);
	}

	.continue {
		display: block;
		margin-top: 16px;
		font-family: var(--font-ui);
		font-size: 15px;
		text-align: center;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.continue:hover {
		color: var(--accent);
	}

	/* ---------- Responsive ---------- */

	@media (max-width: 960px) {
		.layout {
			grid-template-columns: 1fr;
		}

		.summary {
			position: static;
			margin-top: 0;
		}
	}

</style>
