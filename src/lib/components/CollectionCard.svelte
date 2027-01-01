<!--
	Editorial collection tile: full-bleed photo, bottom shade, name + tagline + count.
	Fills its grid cell, so the parent controls the size (tall/feature tiles via grid spans).
-->
<script lang="ts">
	import type { Collection } from '#lib/data/catalog.ts';

	type Props = { collection: Collection; count: number; headingLevel?: 'h2' | 'h3' };
	let { collection, count, headingLevel = 'h3' }: Props = $props();
</script>

<a class="tile" href="/collections/{collection.id}">
	<img src={collection.image} alt="" loading="lazy" decoding="async" />
	<div class="body">
		<p class="count">{count} {count === 1 ? 'piece' : 'pieces'}</p>
		<svelte:element this={headingLevel} class="name">{collection.name}</svelte:element>
		<p class="tagline">{collection.tagline}</p>
		<span class="cta">
			Explore
			<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
				<path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
		</span>
	</div>
</a>

<style>
	.tile {
		position: relative;
		display: flex;
		align-items: flex-end;
		width: 100%;
		height: 100%;
		min-height: 320px;
		overflow: hidden;
		background: #2a2233;
		color: var(--white);
		isolation: isolate;
	}

	img {
		position: absolute;
		inset: 0;
		z-index: -2;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.8s var(--ease-out);
	}

	.tile::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: linear-gradient(to top, rgba(12, 8, 20, 0.78) 0%, rgba(12, 8, 20, 0.15) 50%, rgba(12, 8, 20, 0) 70%);
		transition: background 0.4s;
	}

	.body {
		padding: clamp(20px, 2.2vw, 32px);
	}

	.count {
		margin: 0 0 8px;
		font-family: var(--font-ui);
		font-size: 13px;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: rgba(255, 255, 255, 0.75);
	}

	.name {
		margin: 0;
		font-family: var(--font-ui);
		font-size: clamp(26px, 2.4vw, 36px);
		font-weight: 500;
		line-height: 1.1;
		letter-spacing: -0.02em;
	}

	.tagline {
		margin: 6px 0 0;
		font-size: clamp(15px, 1.2vw, 18px);
		font-weight: 300;
		color: rgba(255, 255, 255, 0.85);
	}

	.cta {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		margin-top: 18px;
		padding: 9px 16px;
		border-radius: 999px;
		background: var(--lime);
		color: var(--ink);
		font-size: 15px;
		transition: gap 0.3s var(--ease-out);
	}

	@media (hover: hover) {
		.tile:hover img {
			transform: scale(1.05);
		}

		.tile:hover .cta {
			gap: 12px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		img,
		.cta {
			transition: none;
		}
	}
</style>
