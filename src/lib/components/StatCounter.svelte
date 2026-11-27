<!--
	Number that counts up from 0 the first time it scrolls into view.
	<StatCounter value={10} suffix="K+" label="Happy Customers" />
-->
<script lang="ts">
	import { onMount } from 'svelte';

	type Props = { value: number; suffix?: string; label: string; duration?: number };
	let { value, suffix = '', label, duration = 1600 }: Props = $props();

	let el: HTMLElement;
	// null = show the final number (server render, no JS, reduced motion).
	let shown = $state<number | null>(null);

	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		shown = 0;
		let frame = 0;
		const io = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				io.disconnect();
				const start = performance.now();
				const tick = (now: number) => {
					const t = Math.min((now - start) / duration, 1);
					const eased = 1 - Math.pow(1 - t, 3);
					shown = Math.round(eased * value);
					if (t < 1) frame = requestAnimationFrame(tick);
				};
				frame = requestAnimationFrame(tick);
			},
			{ threshold: 0.4 }
		);
		io.observe(el);

		return () => {
			io.disconnect();
			cancelAnimationFrame(frame);
		};
	});
</script>

<div class="stat" bind:this={el}>
	<dt class="label">{label}</dt>
	<dd class="value" aria-label="{value}{suffix}">
		<span aria-hidden="true">{shown ?? value}{suffix}</span>
	</dd>
</div>

<style>
	/* Value is visually first; label follows (dt stays first for semantics). */
	.stat {
		display: flex;
		flex-direction: column-reverse;
		justify-content: flex-end;
		gap: clamp(10px, 1.2vw, 16px);
	}

	.value {
		margin: 0;
		font-family: var(--font);
		font-size: clamp(42px, 3.9vw, 58px);
		font-weight: 400;
		line-height: 1;
		letter-spacing: -0.03em;
		color: var(--text-stat);
		font-variant-numeric: tabular-nums;
	}

	.label {
		font-family: var(--font);
		font-size: clamp(16px, 1.3vw, 20px);
		font-weight: 400;
		color: var(--text-stat);
	}
</style>
