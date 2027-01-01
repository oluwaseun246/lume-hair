<script lang="ts">
	import { site } from '#lib/site.ts';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import ArticleCard from '#lib/components/ArticleCard.svelte';
	import ProductGridSection from '#lib/components/ProductGridSection.svelte';
	import SectionHeading from '#lib/components/SectionHeading.svelte';
	import { formatDate } from '#lib/data/journal.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const a = $derived(data.article);

	let copied = $state(false);
	async function share() {
		const url = location.href;
		if (navigator.share) {
			try {
				await navigator.share({ title: a.title, url });
			} catch {
				// Share sheet dismissed.
			}
			return;
		}
		await navigator.clipboard?.writeText(url);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}
</script>

<svelte:head>
	<title>{a.title} — {site.shortName} Journal</title>
	<meta name="description" content={a.excerpt} />
</svelte:head>

<Header solid />

<main>
	<article class="article">
		<header class="head">
			<nav aria-label="Breadcrumb">
				<ol class="crumbs">
					<li><a href="/">Home</a></li>
					<li><a href="/journal">Journal</a></li>
					<li><a href="/journal?topic={a.category}">{a.category}</a></li>
				</ol>
			</nav>
			<h1>{a.title}</h1>
			<p class="excerpt">{a.excerpt}</p>
			<div class="meta">
				<span>By the {site.shortName} Team</span>
				<span aria-hidden="true">·</span>
				<time datetime={a.date}>{formatDate(a.date)}</time>
				<span aria-hidden="true">·</span>
				<span>{a.readMinutes} min read</span>
				<button class="share" onclick={share}>{copied ? 'Link copied' : 'Share'}</button>
			</div>
		</header>

		<div class="cover"><img src={a.image} alt="" /></div>

		<div class="body">
			{#each a.sections as s, i (i)}
				{#if s.heading}<h2>{s.heading}</h2>{/if}
				{#each s.paragraphs as para, j (j)}
					<p class:lead={i === 0 && j === 0}>{para}</p>
				{/each}
			{/each}
		</div>
	</article>

	{#if data.products.length}
		<ProductGridSection
			id="shop-the-article"
			eyebrow="Shop the Article"
			title="Featured in This Story"
			items={data.products.map((p) => ({ ...p, href: `/shop/${p.id}` }))}
		/>
	{/if}

	<section class="more" aria-labelledby="more-title">
		<SectionHeading id="more-title" eyebrow="Keep Reading" title="More From the Journal" />
		<ul class="more-grid">
			{#each data.more as m (m.slug)}
				<li><ArticleCard article={m} /></li>
			{/each}
		</ul>
	</section>
</main>

<Footer />

<style>
	.article {
		background: var(--paper);
		color: var(--text-dark);
		padding: calc(68px + clamp(32px, 4vw, 64px)) var(--section-x) var(--section-y);
	}

	.head,
	.body {
		max-width: 760px;
		margin: 0 auto;
	}

	.crumbs {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0 0 20px;
		padding: 0;
		list-style: none;
		font-size: 15px;
		font-weight: 300;
		color: var(--text-muted);
	}

	.crumbs li + li::before {
		content: '/';
		margin-right: 8px;
		opacity: 0.5;
	}

	.crumbs a:hover {
		color: var(--accent);
	}

	h1 {
		margin: 0;
		font-family: var(--font-ui);
		font-size: clamp(32px, 3.6vw, 54px);
		font-weight: 500;
		line-height: 1.1;
		letter-spacing: -0.025em;
	}

	.excerpt {
		margin: 18px 0 0;
		font-size: clamp(18px, 1.4vw, 21px);
		line-height: 1.5;
		color: var(--text-muted);
	}

	.meta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 10px;
		margin-top: 24px;
		padding-top: 20px;
		border-top: 1px solid #ece9e5;
		font-family: var(--font-ui);
		font-size: 14px;
		color: var(--text-muted);
	}

	.share {
		margin-left: auto;
		padding: 8px 16px;
		border: 1px solid #dcd8d3;
		border-radius: 999px;
		font-family: var(--font-ui);
		font-size: 14px;
		color: var(--text-dark);
		transition: border-color 0.2s;
	}

	.share:hover {
		border-color: var(--text-dark);
	}

	.cover {
		max-width: 1100px;
		margin: clamp(32px, 4vw, 56px) auto;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		background: #eeeae8;
	}

	.cover img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center 30%;
	}

	.body h2 {
		margin: 40px 0 0;
		font-family: var(--font-ui);
		font-size: clamp(22px, 1.8vw, 26px);
		font-weight: 500;
		letter-spacing: -0.01em;
	}

	.body p {
		margin: 16px 0 0;
		font-size: 18px;
		line-height: 1.7;
		color: #3b3b40;
	}

	.body p.lead {
		margin-top: 0;
		font-size: 20px;
		color: var(--text-dark);
	}

	.more {
		background: #f7f5f2;
		color: var(--text-dark);
		padding: var(--section-y) var(--section-x);
	}

	.more-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 40px clamp(16px, 2vw, 28px);
		margin: clamp(40px, 4.8vw, 64px) 0 0;
		padding: 0;
		list-style: none;
	}

	@media (max-width: 900px) {
		.more-grid {
			grid-template-columns: 1fr 1fr;
		}
	}

	@media (max-width: 560px) {
		.more-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
