<script lang="ts">
	import { site } from '#lib/site.ts';
	import heroBg from '#lib/assets/hero_bg.webp';
	import Button from './Button.svelte';

	const socials = [
		{ label: 'FB', name: 'Facebook', href: site.social.facebook.url },
		{ label: 'X', name: 'X (Twitter)', href: site.social.x.url },
		{ label: 'IN', name: 'Instagram', href: site.social.instagram.url }
	].filter((s) => s.href);
</script>

<section class="hero" style:--hero-bg="url({heroBg})">
	<div class="content">
		<h1>Luxury Hair, Perfection</h1>
		<p>
			Premium human hair wigs with natural movement, flawless texture, and effortless styling for
			every occasion.
		</p>
		<Button href="#collections">Explore Collection</Button>
	</div>

	<ul class="socials" aria-label="Follow us">
		{#each socials as s (s.label)}
			<li>
				<a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.name}>{s.label}</a>
			</li>
		{/each}
	</ul>
</section>

<style>
	.hero {
		position: relative;
		display: flex;
		align-items: flex-end;
		min-height: max(100svh, 600px);
		padding: 120px var(--gutter) clamp(40px, 9vh, 82px);
		padding-left: clamp(16px, 3.3vw, 50px);
		/* Keep copy clear of the vertical social links on the right. */
		padding-right: clamp(72px, 9vw, 130px);
		background-color: var(--plum);
		background-image: var(--hero-bg);
		background-size: cover;
		background-position: 62% 30%;
		isolation: isolate;
		overflow: hidden;
	}

	/* Darken the top behind the nav and the bottom-left behind the copy. */
	.hero::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background:
			linear-gradient(to bottom, rgba(12, 8, 20, 0.6) 0%, rgba(12, 8, 20, 0) 18%),
			linear-gradient(to top, rgba(12, 8, 20, 0.35) 0%, rgba(12, 8, 20, 0) 40%);
		pointer-events: none;
	}

	.content {
		max-width: 1000px;
		animation: rise 0.9s var(--ease-out) both;
	}

	h1 {
		margin: 0 0 clamp(16px, 2.4vh, 28px);
		font-size: clamp(42px, 6.2vw, 94px);
		font-weight: 500;
		line-height: 1.02;
		letter-spacing: -0.025em;
	}

	p {
		max-width: 760px;
		margin: 0 0 clamp(28px, 5vh, 48px);
		font-size: clamp(17px, 1.72vw, 26px);
		font-weight: 350;
		line-height: 1.25;
	}

	.socials {
		position: absolute;
		right: clamp(16px, 3.3vw, 50px);
		bottom: clamp(40px, 9vh, 82px);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
		margin: 0;
		padding: 0;
		list-style: none;
		animation: rise 0.9s 0.15s var(--ease-out) both;
	}

	.socials a {
		display: block;
		padding: 4px;
		font-size: 16px;
		font-weight: 300;
		transition: color 0.2s;
	}

	.socials a:hover {
		color: var(--lime);
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(24px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.content,
		.socials {
			animation: none;
		}
	}

	@media (max-width: 640px) {
		.hero {
			min-height: max(100svh, 560px);
			padding-right: 16px;
			background-position: 55% top;
		}

		.hero::before {
			background:
				linear-gradient(to bottom, rgba(12, 8, 20, 0.6) 0%, rgba(12, 8, 20, 0) 18%),
				linear-gradient(to top, rgba(12, 8, 20, 0.75) 0%, rgba(12, 8, 20, 0) 55%);
		}

		.socials {
			/* Sit in a row beside the CTA, vertically centred on it. */
			flex-direction: row;
			height: 48px;
			gap: 10px;
		}

		.socials a {
			font-size: 14px;
		}
	}
</style>
