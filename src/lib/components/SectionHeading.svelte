<!--
	Reusable section heading: dot + eyebrow label, title, optional description.
	Usage:
	<SectionHeading eyebrow="Featured Collection" title="Find Your Perfect Wig" description="…" />
-->
<script lang="ts">
	type Props = {
		eyebrow?: string;
		title: string;
		description?: string;
		align?: 'center' | 'left';
		/** `lg` = large green display title with a wider description (e.g. About section). */
		size?: 'md' | 'lg';
		/** Max width of the description, e.g. "540px" (defaults: 420px md, 540px lg). */
		descriptionWidth?: string;
		/** Heading level for the title (defaults to h2). */
		level?: 'h1' | 'h2' | 'h3';
		id?: string;
	};

	let {
		eyebrow,
		title,
		description,
		align = 'center',
		size = 'md',
		descriptionWidth,
		level = 'h2',
		id
	}: Props = $props();
</script>

<div
	class="heading"
	class:left={align === 'left'}
	class:lg={size === 'lg'}
	style:--desc-width={descriptionWidth}
>
	{#if eyebrow}
		<p class="eyebrow">{eyebrow}</p>
	{/if}
	<svelte:element this={level} class="title" {id}>{title}</svelte:element>
	{#if description}
		<p class="description">{description}</p>
	{/if}
</div>

<style>
	.heading {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		color: var(--text-dark);
	}

	.heading.left {
		align-items: flex-start;
		text-align: left;
	}

	.eyebrow {
		display: inline-flex;
		align-items: center;
		gap: 12px;
		margin: 0 0 14px;
		font-family: var(--font);
		font-size: clamp(16px, 1.3vw, 20px);
		font-weight: 300;
		color: var(--text-muted);
	}

	.eyebrow::before {
		content: '';
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--accent);
	}

	.title {
		margin: 0;
		font-family: var(--font-ui);
		font-size: clamp(32px, 3.2vw, 48px);
		font-weight: 500;
		line-height: 1.15;
		letter-spacing: -0.02em;
	}

	.description {
		max-width: var(--desc-width, 420px);
		margin: 18px 0 0;
		font-family: var(--font);
		font-size: clamp(16px, 1.2vw, 18px);
		font-weight: 400;
		line-height: 1.4;
		color: var(--text-muted);
	}

	/* ---------- Large variant ---------- */

	.lg .eyebrow {
		margin-bottom: clamp(14px, 1.6vw, 24px);
	}

	.lg .title {
		font-family: var(--font);
		font-size: clamp(36px, 3.9vw, 58px);
		font-weight: 600;
		line-height: 1.06;
		letter-spacing: -0.035em;
		color: var(--green);
	}

	.lg .description {
		max-width: var(--desc-width, 540px);
		margin-top: clamp(20px, 2.2vw, 32px);
		font-size: clamp(16px, 1.35vw, 20px);
		line-height: 1.55;
	}
</style>
