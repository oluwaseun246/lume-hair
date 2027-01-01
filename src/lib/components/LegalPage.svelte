<!--
	Long-form policy layout: hero, sticky table of contents, numbered sections.
	Used by Terms, Privacy and Payment Methods.
-->
<script lang="ts">
	import { site } from '#lib/site.ts';
	import Header from './Header.svelte';
	import Footer from './Footer.svelte';
	import PageHero from './PageHero.svelte';

	type Section = { id: string; heading: string; paragraphs: string[]; list?: string[] };
	type Props = { title: string; intro: string; updated: string; sections: Section[] };

	let { title, intro, updated, sections }: Props = $props();
</script>

<svelte:head>
	<title>{title} — {site.name}</title>
	<meta name="description" content={intro} />
</svelte:head>

<Header />

<main>
	<PageHero {title} description={intro} crumbs={[{ label: 'Home', href: '/' }, { label: title }]} />

	<section class="legal">
		<aside class="toc">
			<p class="updated">Last updated {updated}</p>
			<nav aria-label="On this page">
				<p class="toc-label">On this page</p>
				<ol>
					{#each sections as s (s.id)}
						<li><a href="#{s.id}">{s.heading}</a></li>
					{/each}
				</ol>
			</nav>
		</aside>

		<div class="content">
			{#each sections as s, i (s.id)}
				<section id={s.id} aria-labelledby="{s.id}-h">
					<h2 id="{s.id}-h"><span class="num">{String(i + 1).padStart(2, '0')}</span>{s.heading}</h2>
					{#each s.paragraphs as p, j (j)}
						<p>{p}</p>
					{/each}
					{#if s.list}
						<ul>
							{#each s.list as item, k (k)}
								<li>{item}</li>
							{/each}
						</ul>
					{/if}
				</section>
			{/each}

			<div class="contact-box">
				<p>Questions about this page?</p>
				<a href="/contact">Contact our team →</a>
			</div>
		</div>
	</section>
</main>

<Footer />

<style>
	.legal {
		display: grid;
		grid-template-columns: 260px minmax(0, 760px);
		gap: clamp(40px, 6vw, 96px);
		background: var(--paper);
		color: var(--text-dark);
		padding: var(--section-y) var(--section-x);
	}

	.toc {
		position: sticky;
		top: 96px;
		align-self: start;
	}

	.updated {
		margin: 0 0 24px;
		font-size: 15px;
		color: var(--text-muted);
	}

	.toc-label {
		margin: 0 0 12px;
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.toc ol {
		display: grid;
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;
		border-left: 1px solid #ece9e5;
	}

	.toc a {
		display: block;
		padding: 7px 0 7px 16px;
		margin-left: -1px;
		border-left: 1px solid transparent;
		font-family: var(--font-ui);
		font-size: 15px;
		color: var(--text-muted);
		transition:
			color 0.2s,
			border-color 0.2s;
	}

	.toc a:hover {
		color: var(--text-dark);
		border-color: var(--ink);
	}

	.content section + section {
		margin-top: 48px;
		padding-top: 48px;
		border-top: 1px solid #ece9e5;
	}

	.content section {
		scroll-margin-top: 96px;
	}

	h2 {
		display: flex;
		align-items: baseline;
		gap: 14px;
		margin: 0;
		font-family: var(--font-ui);
		font-size: clamp(22px, 1.8vw, 26px);
		font-weight: 500;
		letter-spacing: -0.01em;
	}

	.num {
		font-size: 14px;
		font-weight: 600;
		color: var(--accent);
	}

	.content p,
	.content li {
		font-size: 17px;
		line-height: 1.7;
		color: #3b3b40;
	}

	.content p {
		margin: 16px 0 0;
	}

	.content ul {
		margin: 12px 0 0;
		padding-left: 22px;
	}

	.contact-box {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-top: 56px;
		padding: 24px 28px;
		background: #f7f5f2;
		font-family: var(--font-ui);
	}

	.contact-box p {
		margin: 0;
		font-size: 17px;
	}

	.contact-box a {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	@media (max-width: 900px) {
		.legal {
			grid-template-columns: 1fr;
		}

		.toc {
			position: static;
		}
	}
</style>
