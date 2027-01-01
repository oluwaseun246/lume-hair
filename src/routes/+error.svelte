<!-- Site-wide error page (404 and others), keeping the header and footer. -->
<script lang="ts">
	import { site } from '#lib/site.ts';
	import { page } from '$app/state';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import Button from '#lib/components/Button.svelte';
	import { collections } from '#lib/data/catalog.ts';
	import { ui } from '#lib/ui.svelte.ts';

	const notFound = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{notFound ? 'Page Not Found' : 'Something Went Wrong'} — {site.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Header solid />

<main class="error-page">
	<p class="code" aria-hidden="true">{page.status}</p>
	<h1>{notFound ? 'This page took a style break' : 'Something went wrong'}</h1>
	<p class="text">
		{notFound
			? "The page you're looking for has moved or doesn't exist. Let's get you back to something beautiful."
			: 'We hit an unexpected problem. Please try again in a moment.'}
	</p>

	<div class="actions">
		<Button href="/" size="lg">Back to Home</Button>
		<button class="search" onclick={() => ui.openSearch()}>Search the store</button>
	</div>

	{#if notFound}
		<nav class="popular" aria-label="Popular collections">
			<p>Popular collections</p>
			<ul>
				{#each collections as c (c.id)}
					<li><a href="/collections/{c.id}">{c.name}</a></li>
				{/each}
			</ul>
		</nav>
	{/if}
</main>

<Footer />

<style>
	.error-page {
		display: flex;
		flex-direction: column;
		align-items: center;
		min-height: 80vh;
		padding: calc(68px + clamp(48px, 8vw, 120px)) var(--section-x) var(--section-y);
		background: var(--paper);
		color: var(--text-dark);
		text-align: center;
	}

	.code {
		margin: 0;
		font-family: var(--font-ui);
		font-size: clamp(120px, 18vw, 240px);
		font-weight: 600;
		line-height: 0.9;
		letter-spacing: -0.05em;
		color: transparent;
		-webkit-text-stroke: 2px var(--plum);
	}

	h1 {
		margin: 28px 0 0;
		font-family: var(--font-ui);
		font-size: clamp(28px, 2.8vw, 42px);
		font-weight: 500;
		letter-spacing: -0.02em;
	}

	.text {
		max-width: 520px;
		margin: 16px 0 0;
		font-size: 18px;
		line-height: 1.5;
		color: var(--text-muted);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 16px;
		margin-top: 32px;
	}

	.search {
		height: 50px;
		padding: 0 22px;
		border: 1px solid #dcd8d3;
		border-radius: 12px;
		font-size: 18px;
		color: var(--text-dark);
		transition: border-color 0.2s;
	}

	.search:hover {
		border-color: var(--text-dark);
	}

	.popular {
		margin-top: 56px;
	}

	.popular p {
		margin: 0 0 14px;
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.popular ul {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.popular a {
		display: block;
		padding: 9px 16px;
		border: 1px solid #dcd8d3;
		border-radius: 999px;
		font-family: var(--font-ui);
		font-size: 15px;
		transition: border-color 0.2s;
	}

	.popular a:hover {
		border-color: var(--text-dark);
	}
</style>
