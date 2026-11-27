<!--
	Lime call-to-action button. Renders an <a> when `href` is set, otherwise a <button>.
	<Button href="#collections">Explore Collection</Button>
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		href?: string;
		type?: 'button' | 'submit';
		size?: 'md' | 'lg';
		onclick?: (e: MouseEvent) => void;
		children: Snippet;
	};

	let { href, type = 'button', size = 'md', onclick, children }: Props = $props();
</script>

{#if href}
	<a class="btn {size}" {href} {onclick}>{@render children()}</a>
{:else}
	<button class="btn {size}" {type} {onclick}>{@render children()}</button>
{/if}

<style>
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 48px;
		padding: 0 20px;
		border: 0;
		border-radius: 12px;
		background: var(--lime);
		color: var(--ink);
		font-family: var(--font);
		font-size: 17px;
		font-weight: 400;
		text-decoration: none;
		cursor: pointer;
		transition:
			background 0.2s,
			transform 0.2s var(--ease-out);
	}

	.btn.lg {
		height: 50px;
		padding: 0 22px;
		font-size: 18px;
	}

	.btn:hover {
		background: var(--lime-hover);
		transform: translateY(-2px);
	}

	.btn:active {
		transform: translateY(0);
	}
</style>
