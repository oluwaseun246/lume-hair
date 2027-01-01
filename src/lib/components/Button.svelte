<!--
	Lime call-to-action button. Renders an <a> when `href` is set, otherwise a <button>.
	<Button href="#collections">Explore Collection</Button>

	Hover: label rolls up (a copy slides in from below), a darker fill sweeps across,
	and the button lifts slightly. Disabled for prefers-reduced-motion.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		href?: string;
		type?: 'button' | 'submit';
		size?: 'md' | 'lg';
		disabled?: boolean;
		onclick?: (e: MouseEvent) => void;
		children: Snippet;
	};

	let { href, type = 'button', size = 'md', disabled = false, onclick, children }: Props = $props();
</script>

{#snippet inner()}
	<span class="roll">
		<span class="text">{@render children()}</span>
		<span class="text copy" aria-hidden="true">{@render children()}</span>
	</span>
{/snippet}

{#if href}
	<a class="btn {size}" {href} {onclick}>{@render inner()}</a>
{:else}
	<button class="btn {size}" {type} {disabled} {onclick}>{@render inner()}</button>
{/if}

<style>
	.btn:disabled {
		cursor: progress;
		opacity: 0.7;
		pointer-events: none;
	}

	.btn {
		position: relative;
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
		overflow: hidden;
		isolation: isolate;
		box-shadow: 0 0 0 0 rgba(230, 253, 98, 0);
		transition:
			transform 0.35s var(--ease-out),
			box-shadow 0.35s var(--ease-out);
	}

	.btn.lg {
		height: 50px;
		padding: 0 22px;
		font-size: 18px;
	}

	/* Darker lime fill that sweeps in from the left. */
	.btn::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: var(--lime-hover);
		transform: scaleX(0);
		transform-origin: right;
		transition: transform 0.45s var(--ease-out);
	}

	/* Text roll: two stacked copies, the window shows one line at a time. */
	.roll {
		position: relative;
		display: block;
		overflow: hidden;
		line-height: 1.3;
	}

	.text {
		display: block;
		transition: transform 0.45s var(--ease-out);
	}

	.copy {
		position: absolute;
		inset: 0;
		transform: translateY(100%);
	}

	@media (hover: hover) {
		.btn:hover {
			transform: translateY(-2px);
			box-shadow: 0 10px 24px -8px rgba(230, 253, 98, 0.55);
		}

		.btn:hover::before {
			transform: scaleX(1);
			transform-origin: left;
		}

		.btn:hover .text {
			transform: translateY(-100%);
		}

		.btn:hover .copy {
			transform: translateY(0);
		}
	}

	.btn:active {
		transform: translateY(0) scale(0.97);
		transition-duration: 0.1s;
	}

	.btn:focus-visible::before {
		transform: scaleX(1);
	}

	@media (prefers-reduced-motion: reduce) {
		.btn,
		.btn::before,
		.text {
			transition: none;
		}

		.btn:hover {
			transform: none;
		}

		/* Keep a colour change, skip the motion. */
		.btn:hover .text,
		.btn:hover .copy {
			transform: none;
		}

		.btn:hover .copy {
			visibility: hidden;
		}
	}
</style>
