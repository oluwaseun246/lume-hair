<!--
	Slide-in cart from the right. Mounted once in the root layout; open with ui.openCart().
	Uses a modal <dialog> for focus trapping, Esc to close and an inert page behind.
-->
<script lang="ts">
	import { cart } from '#lib/cart.svelte.ts';
	import { ui } from '#lib/ui.svelte.ts';
	import { collections } from '#lib/data/catalog.ts';
	import CartLineItem from './cart/CartLineItem.svelte';
	import FreeShippingBar from './cart/FreeShippingBar.svelte';
	import { money } from './cart/format.ts';

	let dialog = $state<HTMLDialogElement>();

	$effect(() => {
		if (!dialog) return;
		if (ui.cartOpen && !dialog.open) {
			dialog.showModal();
		} else if (!ui.cartOpen && dialog.open) {
			dialog.close();
		}
	});
</script>

<dialog
	class="drawer"
	bind:this={dialog}
	aria-labelledby="cart-drawer-title"
	onclose={() => (ui.cartOpen = false)}
	onclick={(e) => e.target === dialog && (ui.cartOpen = false)}
>
	<div class="inner">
		<header class="head">
			<h2 id="cart-drawer-title">
				Your Cart
				{#if cart.count}<span class="count">({cart.count})</span>{/if}
			</h2>
			<button class="close" aria-label="Close cart" onclick={() => (ui.cartOpen = false)}>
				<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
					<path d="M3 3l10 10M13 3 3 13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
				</svg>
			</button>
		</header>

		{#if cart.lines.length}
			<div class="ship"><FreeShippingBar /></div>

			<ul class="lines" aria-label="Items in your cart">
				{#each cart.lines as line (line.key)}
					<li><CartLineItem {line} compact /></li>
				{/each}
			</ul>

			<footer class="foot">
				<div class="subtotal">
					<span>Subtotal</span>
					<strong>{money(cart.subtotal)}</strong>
				</div>
				<p class="tax">Shipping and taxes calculated at checkout.</p>

				<a class="checkout" href="/checkout">Checkout</a>
				<a class="view" href="/cart">View full cart</a>
			</footer>
		{:else}
			<div class="empty">
				<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true">
					<path d="M10 16h28l-2.5 22a3 3 0 0 1-3 2.6h-17a3 3 0 0 1-3-2.6L10 16Z M17 16v-3a7 7 0 0 1 14 0v3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />
				</svg>
				<p class="empty-title">Your cart is empty</p>
				<p class="empty-text">Start with a texture you love.</p>
				<ul class="suggest">
					{#each collections as c (c.id)}
						<li><a href="/collections/{c.id}">{c.name}</a></li>
					{/each}
				</ul>
				<a class="shop" href="/shop">Shop all</a>
			</div>
		{/if}
	</div>
</dialog>

<style>
	.drawer {
		margin: 0 0 0 auto;
		width: min(440px, 100vw);
		max-width: none;
		height: 100%;
		max-height: none;
		padding: 0;
		border: 0;
		background: var(--paper);
		color: var(--text-dark);
		font-family: var(--font);
	}

	.drawer[open] {
		animation: slide-in 0.35s var(--ease-out);
	}

	.drawer::backdrop {
		background: rgba(12, 8, 20, 0.5);
		backdrop-filter: blur(2px);
		animation: fade 0.35s var(--ease-out);
	}

	@keyframes slide-in {
		from {
			transform: translateX(100%);
		}
	}

	@keyframes fade {
		from {
			opacity: 0;
		}
	}

	.inner {
		display: flex;
		flex-direction: column;
		height: 100%;
	}

	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20px 24px;
		border-bottom: 1px solid #ece9e5;
	}

	h2 {
		margin: 0;
		font-family: var(--font-ui);
		font-size: 20px;
		font-weight: 500;
	}

	.count {
		color: var(--text-muted);
		font-weight: 400;
	}

	.close {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		color: var(--text-dark);
	}

	.close:hover {
		background: #f3f1ee;
	}

	.ship {
		padding: 18px 24px;
		background: #f7f5f2;
	}

	.lines {
		flex: 1;
		overflow-y: auto;
		margin: 0;
		padding: 0 24px;
		list-style: none;
	}

	.lines li {
		padding: 20px 0;
	}

	.lines li + li {
		border-top: 1px solid #ece9e5;
	}

	.foot {
		padding: 20px 24px 24px;
		border-top: 1px solid #ece9e5;
	}

	.subtotal {
		display: flex;
		justify-content: space-between;
		font-family: var(--font-ui);
		font-size: 17px;
	}

	.tax {
		margin: 6px 0 0;
		font-size: 13px;
		color: var(--text-muted);
	}

	.checkout {
		display: grid;
		place-items: center;
		width: 100%;
		height: 52px;
		margin-top: 16px;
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

	.view {
		display: block;
		margin-top: 14px;
		font-family: var(--font-ui);
		font-size: 15px;
		text-align: center;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.view:hover {
		color: var(--accent);
	}

	/* ---------- Empty ---------- */

	.empty {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 32px 24px;
		text-align: center;
	}

	.empty svg {
		color: var(--text-muted);
	}

	.empty-title {
		margin: 16px 0 0;
		font-family: var(--font-ui);
		font-size: 20px;
		font-weight: 500;
	}

	.empty-text {
		margin: 6px 0 0;
		color: var(--text-muted);
	}

	.suggest {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 8px;
		margin: 24px 0 0;
		padding: 0;
		list-style: none;
	}

	.suggest a {
		display: block;
		padding: 8px 14px;
		border: 1px solid #dcd8d3;
		border-radius: 999px;
		font-family: var(--font-ui);
		font-size: 14px;
		transition: border-color 0.2s;
	}

	.suggest a:hover {
		border-color: var(--text-dark);
	}

	.shop {
		margin-top: 24px;
		padding: 12px 28px;
		border-radius: 999px;
		background: var(--lime);
		color: var(--ink);
	}

	.shop:hover {
		background: var(--lime-hover);
	}

	@media (prefers-reduced-motion: reduce) {
		.drawer[open],
		.drawer::backdrop {
			animation: none;
		}
	}
</style>
