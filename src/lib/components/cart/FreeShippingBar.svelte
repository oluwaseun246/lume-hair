<script lang="ts">
	import { cart, FREE_SHIPPING_THRESHOLD } from '#lib/cart.svelte.ts';
	import { money } from './format.ts';

	const remaining = $derived(Math.max(0, FREE_SHIPPING_THRESHOLD - cart.subtotal));
	const progress = $derived(Math.min(100, (cart.subtotal / FREE_SHIPPING_THRESHOLD) * 100));
</script>

<div class="ship-bar">
	<p>
		{#if remaining > 0}
			You're <strong>{money(remaining)}</strong> away from free shipping
		{:else}
			You've unlocked <strong>free shipping</strong>
		{/if}
	</p>
	<div
		class="track"
		role="progressbar"
		aria-label="Progress to free shipping"
		aria-valuemin="0"
		aria-valuemax="100"
		aria-valuenow={Math.round(progress)}
	>
		<span style:width="{progress}%"></span>
	</div>
</div>

<style>
	p {
		margin: 0 0 10px;
		font-size: 15px;
		color: var(--text-dark);
	}

	.track {
		height: 6px;
		border-radius: 3px;
		background: #e4e0db;
		overflow: hidden;
	}

	.track span {
		display: block;
		height: 100%;
		border-radius: 3px;
		background: var(--ink);
		transition: width 0.5s var(--ease-out);
	}

	@media (prefers-reduced-motion: reduce) {
		.track span {
			transition: none;
		}
	}
</style>
