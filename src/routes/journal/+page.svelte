<script lang="ts">
	import { site } from '#lib/site.ts';
	import { page } from '$app/state';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import PageHero from '#lib/components/PageHero.svelte';
	import ArticleCard from '#lib/components/ArticleCard.svelte';
	import { publishedArticles, formatDate } from '#lib/data/journal.ts';

	const articles = publishedArticles(site.content.journal);
	/** Topics = the categories the articles use. */
	const filters = ['All', ...new Set(articles.map((a) => a.category).filter(Boolean))];
	const active = $derived(filters.find((f) => f === page.url.searchParams.get('topic')) ?? 'All');

	const sorted = articles;
	const visible = $derived(active === 'All' ? sorted : sorted.filter((a) => a.category === active));
	const featured = $derived(active === 'All' ? visible[0] : null);
	const rest = $derived(featured ? visible.slice(1) : visible);
	const available = new Set(articles.map((a) => a.category));
</script>

<svelte:head>
	<title>Journal — {site.name}</title>
	<meta name="description" content="Hair care guides, styling inspiration and wig advice from the {site.name} team." />
</svelte:head>

<Header />

<main>
	<PageHero
		title="The Journal"
		description="Care guides, styling inspiration and honest advice from our stylists."
		crumbs={[{ label: 'Home', href: '/' }, { label: 'Journal' }]}
	/>

	<section class="journal" aria-label="Articles">
		<nav class="topics" aria-label="Topics" data-sveltekit-reset="false" data-sveltekit-replacestate>
			{#each filters as f (f)}
				{#if f === 'All' || available.has(f)}
					<a href={f === 'All' ? '?' : `?topic=${f}`} aria-current={active === f ? 'page' : undefined}>{f}</a>
				{/if}
			{/each}
		</nav>

		{#if featured}
			<a class="featured" href="/journal/{featured.slug}">
				<div class="f-media"><img src={featured.image} alt="" /></div>
				<div class="f-copy">
					<p class="f-meta">
						<span class="cat">Latest · {featured.category}</span>
						<time datetime={featured.date}>{formatDate(featured.date)}</time>
					</p>
					<h2>{featured.title}</h2>
					<p class="f-excerpt">{featured.excerpt}</p>
					<span class="f-more">Read article · {featured.readMinutes} min <span aria-hidden="true">→</span></span>
				</div>
			</a>
		{/if}

		<ul class="grid">
			{#each rest as a (a.slug)}
				<li><ArticleCard article={a} /></li>
			{/each}
		</ul>
	</section>
</main>

<Footer />

<style>
	.journal {
		background: var(--paper);
		color: var(--text-dark);
		padding: clamp(28px, 3.4vw, 48px) var(--section-x) var(--section-y);
	}

	.topics {
		display: flex;
		gap: 10px;
		overflow-x: auto;
		scrollbar-width: none;
	}

	.topics a {
		flex: none;
		padding: 10px 20px;
		border: 1px solid #dcd8d3;
		border-radius: 999px;
		font-family: var(--font-ui);
		font-size: 15px;
		transition: border-color 0.2s;
	}

	.topics a:hover {
		border-color: var(--text-dark);
	}

	.topics a[aria-current='page'] {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--lime);
	}

	.featured {
		display: grid;
		grid-template-columns: 1.2fr 1fr;
		gap: clamp(28px, 4vw, 64px);
		align-items: center;
		margin-top: clamp(32px, 3.6vw, 48px);
		padding-bottom: clamp(40px, 4.8vw, 64px);
		border-bottom: 1px solid #ece9e5;
	}

	.f-media {
		aspect-ratio: 16 / 11;
		overflow: hidden;
		background: #eeeae8;
	}

	.f-media img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.6s var(--ease-out);
	}

	.featured:hover img {
		transform: scale(1.03);
	}

	.f-meta {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin: 0;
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

	.featured h2 {
		margin: 16px 0 0;
		font-family: var(--font-ui);
		font-size: clamp(28px, 2.8vw, 42px);
		font-weight: 500;
		line-height: 1.12;
		letter-spacing: -0.02em;
	}

	.f-excerpt {
		margin: 16px 0 0;
		font-size: 18px;
		line-height: 1.5;
		color: var(--text-muted);
	}

	.f-more {
		display: inline-block;
		margin-top: 24px;
		padding: 12px 22px;
		border-radius: 999px;
		background: var(--lime);
		color: var(--ink);
		font-size: 16px;
	}

	.featured:hover .f-more {
		background: var(--lime-hover);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: clamp(36px, 4vw, 56px) clamp(16px, 2vw, 28px);
		margin: clamp(40px, 4.8vw, 64px) 0 0;
		padding: 0;
		list-style: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.f-media img {
			transition: none;
		}
	}

	@media (max-width: 900px) {
		.featured {
			grid-template-columns: 1fr;
		}

		.grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (max-width: 560px) {
		.grid {
			grid-template-columns: 1fr;
		}
	}
</style>
