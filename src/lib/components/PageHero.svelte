<!--
	Compact plum hero for inner pages (Shop, About, Contact…): breadcrumb, title, intro.
	Sits under the fixed transparent header, so it keeps a dark top.
	<PageHero title="Shop All" crumbs={[{ label: 'Home', href: '/' }, { label: 'Shop' }]} />
-->
<script lang="ts">
	import heroBg from '#lib/assets/hero_bg.webp';

	type Crumb = { label: string; href?: string };
	type Props = {
		title: string;
		description?: string;
		crumbs?: Crumb[];
		image?: string;
		/** CSS background-position for the photo. */
		position?: string;
	};

	let { title, description, crumbs = [], image = heroBg, position = '62% 30%' }: Props = $props();
</script>

<section class="page-hero" style:--page-hero-bg="url({image})" style:--page-hero-pos={position}>
	<div class="content">
		{#if crumbs.length}
			<nav aria-label="Breadcrumb">
				<ol class="crumbs">
					{#each crumbs as crumb, i (crumb.label)}
						<li>
							{#if crumb.href && i < crumbs.length - 1}
								<a href={crumb.href}>{crumb.label}</a>
							{:else}
								<span aria-current="page">{crumb.label}</span>
							{/if}
						</li>
					{/each}
				</ol>
			</nav>
		{/if}
		<h1>{title}</h1>
		{#if description}
			<p>{description}</p>
		{/if}
	</div>
</section>

<style>
	.page-hero {
		position: relative;
		display: flex;
		align-items: flex-end;
		min-height: clamp(340px, 30vw, 440px);
		padding: 120px var(--section-x) clamp(36px, 4.4vw, 64px);
		background-color: var(--plum);
		background-image: var(--page-hero-bg);
		background-size: cover;
		background-position: var(--page-hero-pos);
		isolation: isolate;
		overflow: hidden;
	}

	/* Heavier shade than the home hero: the photo is a texture here, not the subject. */
	.page-hero::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background:
			linear-gradient(to bottom, rgba(12, 8, 20, 0.65) 0%, rgba(12, 8, 20, 0) 35%),
			linear-gradient(to right, rgba(28, 18, 44, 0.85) 0%, rgba(28, 18, 44, 0.35) 70%);
		pointer-events: none;
	}

	.content {
		max-width: 760px;
		animation: rise 0.8s var(--ease-out) both;
	}

	.crumbs {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0 0 clamp(14px, 1.6vw, 22px);
		padding: 0;
		list-style: none;
		font-size: 15px;
		font-weight: 300;
		color: rgba(255, 255, 255, 0.72);
	}

	.crumbs li + li::before {
		content: '/';
		margin-right: 8px;
		opacity: 0.5;
	}

	.crumbs a {
		transition: color 0.2s;
	}

	.crumbs a:hover {
		color: var(--lime);
	}

	.crumbs [aria-current] {
		color: var(--white);
	}

	h1 {
		margin: 0;
		font-size: clamp(40px, 5vw, 76px);
		font-weight: 500;
		line-height: 1.02;
		letter-spacing: -0.025em;
	}

	p {
		max-width: 560px;
		margin: clamp(14px, 1.6vw, 22px) 0 0;
		font-size: clamp(16px, 1.35vw, 20px);
		font-weight: 350;
		line-height: 1.35;
		color: rgba(255, 255, 255, 0.85);
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.content {
			animation: none;
		}
	}
</style>
