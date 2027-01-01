<!-- Heart toggle for the wishlist. Works signed out too (saved on this device). -->
<script lang="ts">
	import { account } from '#lib/account.svelte.ts';

	type Props = { id: string; name: string; variant?: 'overlay' | 'outline' };
	let { id, name, variant = 'overlay' }: Props = $props();

	const saved = $derived(account.isSaved(id));
</script>

<button
	class="wish {variant}"
	class:saved
	aria-pressed={saved}
	aria-label={saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
	onclick={(e) => {
		e.preventDefault();
		e.stopPropagation();
		account.toggleWish(id);
	}}
>
	<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
		<path
			d="M10 16.5s-6.5-3.9-6.5-8.6A3.7 3.7 0 0 1 10 5.6a3.7 3.7 0 0 1 6.5 2.3c0 4.7-6.5 8.6-6.5 8.6Z"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linejoin="round"
		/>
	</svg>
</button>

<style>
	.wish {
		display: grid;
		place-items: center;
		border-radius: 50%;
		color: var(--text-dark);
		transition:
			transform 0.2s var(--ease-out),
			background 0.2s,
			border-color 0.2s;
	}

	.wish path {
		fill: transparent;
		transition: fill 0.2s;
	}

	.wish.saved path {
		fill: var(--accent);
		stroke: var(--accent);
	}

	.wish:active {
		transform: scale(0.88);
	}

	.overlay {
		width: 38px;
		height: 38px;
		background: rgba(255, 255, 255, 0.92);
	}

	.overlay:hover {
		background: var(--white);
	}

	.outline {
		width: 54px;
		height: 54px;
		flex: none;
		border: 1px solid #dcd8d3;
	}

	.outline:hover {
		border-color: var(--text-dark);
	}

	@media (prefers-reduced-motion: reduce) {
		.wish {
			transition: none;
		}
	}
</style>
