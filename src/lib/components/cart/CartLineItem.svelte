<!-- One cart row: thumbnail, name, options, quantity stepper, remove, line total. -->
<script lang="ts">
	import { cart, MAX_QTY, type CartLine } from '#lib/cart.svelte.ts';
	import { money } from './format.ts';

	type Props = { line: CartLine; compact?: boolean };
	let { line, compact = false }: Props = $props();

	const opts = $derived(Object.entries(line.options).map(([k, v]) => `${k}: ${v}`).join(' · '));
</script>

<div class="line" class:compact>
	<a class="thumb" href="/shop/{line.id}" tabindex="-1" aria-hidden="true">
		<img src={line.image} alt="" width="110" height="136" loading="lazy" />
	</a>

	<div class="info">
		<a class="name" href="/shop/{line.id}">{line.name}</a>
		{#if opts}<p class="opts">{opts}</p>{/if}
		{#if !compact}<p class="unit">{money(line.price)} each</p>{/if}

		<div class="actions">
			<div class="qty" role="group" aria-label="Quantity for {line.name}">
				<button
					aria-label="Decrease quantity"
					disabled={line.qty <= 1}
					onclick={() => cart.setQty(line.key, line.qty - 1)}>−</button
				>
				<output aria-live="polite">{line.qty}</output>
				<button
					aria-label="Increase quantity"
					disabled={line.qty >= MAX_QTY}
					onclick={() => cart.setQty(line.key, line.qty + 1)}>+</button
				>
			</div>
			<button class="remove" onclick={() => cart.remove(line.key)}>
				Remove<span class="sr-only"> {line.name}</span>
			</button>
		</div>
	</div>

	<p class="total">{money(line.price * line.qty)}</p>
</div>

<style>
	.line {
		display: grid;
		grid-template-columns: 110px 1fr auto;
		gap: clamp(16px, 2vw, 28px);
		color: var(--text-dark);
		animation: fade 0.3s var(--ease-out);
	}

	.line.compact {
		grid-template-columns: 76px 1fr auto;
		gap: 14px;
	}

	@keyframes fade {
		from {
			opacity: 0;
		}
	}

	.thumb {
		display: block;
		aspect-ratio: 110 / 136;
		overflow: hidden;
		background: #eeeae8;
	}

	.thumb img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.name {
		font-family: var(--font-ui);
		font-size: 18px;
		font-weight: 500;
		line-height: 1.3;
	}

	.compact .name {
		font-size: 15px;
	}

	.name:hover {
		color: var(--accent);
	}

	.opts,
	.unit {
		margin: 6px 0 0;
		font-size: 15px;
		color: var(--text-muted);
	}

	.compact .opts {
		margin-top: 4px;
		font-size: 13px;
	}

	.actions {
		display: flex;
		align-items: center;
		gap: 18px;
		margin-top: 16px;
	}

	.compact .actions {
		margin-top: 10px;
		gap: 14px;
	}

	.qty {
		display: flex;
		align-items: center;
		border: 1px solid #dcd8d3;
		border-radius: 999px;
	}

	.qty button {
		width: 38px;
		height: 40px;
		font-size: 18px;
		color: var(--text-dark);
	}

	.compact .qty button {
		width: 32px;
		height: 32px;
		font-size: 16px;
	}

	.qty button:disabled {
		opacity: 0.3;
		cursor: default;
	}

	.qty output {
		min-width: 20px;
		font-family: var(--font-ui);
		font-size: 15px;
		text-align: center;
	}

	.remove {
		font-family: var(--font-ui);
		font-size: 14px;
		color: var(--text-muted);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.compact .remove {
		font-size: 13px;
	}

	.remove:hover {
		color: var(--accent);
	}

	.total {
		margin: 0;
		font-family: var(--font-ui);
		font-size: 18px;
		font-weight: 600;
	}

	.compact .total {
		font-size: 15px;
	}

	@media (prefers-reduced-motion: reduce) {
		.line {
			animation: none;
		}
	}

	@media (max-width: 520px) {
		.line:not(.compact) {
			grid-template-columns: 84px 1fr;
		}

		.line:not(.compact) .total {
			grid-column: 2;
			font-size: 16px;
		}
	}
</style>
