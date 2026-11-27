<!--
	Full-width photo banner with centred title, text and CTA.
	<ImageBanner id="premium" image={img} title="…" description="…" ctaLabel="Shop Now" ctaHref="#shop" />
-->
<script lang="ts">
	import Button from './Button.svelte';

	type Props = {
		id: string;
		image: string;
		title: string;
		description?: string;
		ctaLabel?: string;
		ctaHref?: string;
		/** Shown while the image loads; pick the photo's backdrop colour. */
		fallbackColor?: string;
		/** CSS background-position, desktop and mobile. */
		position?: string;
		mobilePosition?: string;
	};

	let {
		id,
		image,
		title,
		description,
		ctaLabel,
		ctaHref = '#',
		fallbackColor = '#d9d4d0',
		position = '55% 30%',
		mobilePosition = '62% 20%'
	}: Props = $props();
</script>

<section
	class="banner"
	{id}
	aria-labelledby="{id}-title"
	style:--banner-bg="url({image})"
	style:--banner-fallback={fallbackColor}
	style:--banner-pos={position}
	style:--banner-pos-mobile={mobilePosition}
>
	<div class="content">
		<h2 id="{id}-title">{title}</h2>
		{#if description}
			<p>{description}</p>
		{/if}
		{#if ctaLabel}
			<Button href={ctaHref} size="lg">{ctaLabel}</Button>
		{/if}
	</div>
</section>

<style>
	.banner {
		position: relative;
		display: grid;
		place-items: center;
		min-height: clamp(480px, 44.4vw, 672px);
		padding: var(--section-y) var(--section-x);
		background-color: var(--banner-fallback);
		background-image: var(--banner-bg);
		background-size: cover;
		background-position: var(--banner-pos);
		isolation: isolate;
		text-align: center;
		color: var(--white);
	}

	/* Soft centre shade so white copy stays readable over the photo. */
	.banner::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: radial-gradient(ellipse 50% 45% at 50% 55%, rgba(10, 8, 14, 0.28), rgba(10, 8, 14, 0));
		pointer-events: none;
	}

	.content {
		display: flex;
		flex-direction: column;
		align-items: center;
		max-width: 600px;
	}

	h2 {
		margin: 0;
		max-width: 520px;
		font-family: var(--font-ui);
		font-size: clamp(30px, 2.8vw, 42px);
		font-weight: 500;
		line-height: 1.12;
		letter-spacing: -0.02em;
	}

	p {
		margin: clamp(18px, 2vw, 30px) 0 0;
		max-width: 520px;
		font-family: var(--font-ui);
		font-size: clamp(15px, 1.2vw, 17px);
		font-weight: 400;
		line-height: 1.3;
	}

	.content :global(.btn) {
		margin-top: clamp(24px, 2.4vw, 34px);
	}

	@media (max-width: 640px) {
		.banner {
			background-position: var(--banner-pos-mobile);
		}

		.banner::before {
			background: rgba(10, 8, 14, 0.32);
		}
	}
</style>
