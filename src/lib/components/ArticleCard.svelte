<script lang="ts">
	import { formatDate, type Article } from '#lib/data/journal.ts';

	type Props = { article: Article; headingLevel?: 'h2' | 'h3' };
	let { article, headingLevel = 'h3' }: Props = $props();
</script>

<a class="article-card" href="/journal/{article.slug}">
	<div class="media">
		<img src={article.image} alt="" loading="lazy" decoding="async" />
	</div>
	<p class="meta">
		<span class="cat">{article.category}</span>
		<span aria-hidden="true">·</span>
		<time datetime={article.date}>{formatDate(article.date)}</time>
	</p>
	<svelte:element this={headingLevel} class="title">{article.title}</svelte:element>
	<p class="excerpt">{article.excerpt}</p>
	<span class="more">Read article <span aria-hidden="true">→</span></span>
</a>

<style>
	.article-card {
		display: flex;
		flex-direction: column;
		color: var(--text-dark);
	}

	.media {
		aspect-ratio: 4 / 3;
		overflow: hidden;
		background: #eeeae8;
	}

	img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.6s var(--ease-out);
	}

	.article-card:hover img {
		transform: scale(1.04);
	}

	.meta {
		display: flex;
		gap: 8px;
		margin: 18px 0 0;
		font-family: var(--font-ui);
		font-size: 13px;
		color: var(--text-muted);
	}

	.cat {
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--accent);
	}

	.title {
		margin: 10px 0 0;
		font-family: var(--font-ui);
		font-size: clamp(19px, 1.5vw, 22px);
		font-weight: 500;
		line-height: 1.3;
		letter-spacing: -0.01em;
	}

	.excerpt {
		margin: 10px 0 0;
		font-size: 16px;
		line-height: 1.5;
		color: var(--text-muted);
	}

	.more {
		margin-top: 14px;
		font-family: var(--font-ui);
		font-size: 15px;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.article-card:hover .more {
		color: var(--accent);
	}

	@media (prefers-reduced-motion: reduce) {
		img {
			transition: none;
		}
	}
</style>
