<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { beforeNavigate } from '$app/navigation';
	import favicon from '#lib/assets/favicon.svg';
	import heroBg from '#lib/assets/hero_bg.webp';
	import { page } from '$app/state';
	import CartDrawer from '#lib/components/CartDrawer.svelte';
	import SearchOverlay from '#lib/components/SearchOverlay.svelte';
	import AuthModal from '#lib/components/AuthModal.svelte';
	import DemoBanner from '#lib/components/DemoBanner.svelte';
	import { cart } from '#lib/cart.svelte.ts';
	import { account } from '#lib/account.svelte.ts';
	import { orders } from '#lib/orders.svelte.ts';
	import { ui } from '#lib/ui.svelte.ts';
	import { applySettings, site } from '#lib/site.ts';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	// Store details saved in /admin → Settings, applied before any page renders (also during SSR).
	// svelte-ignore state_referenced_locally
	applySettings(data.settings);

	const absolute = (src: string) => (/^https?:/.test(src) ? src : new URL(src, page.url.origin).href);

	// Saved cart / account live in localStorage, so restore them once in the browser.
	onMount(() => {
		cart.load();
		account.load();
		orders.load();
	});

	// Following a link inside any overlay closes it. Runs before the new page mounts,
	// so a page can still open an overlay itself (e.g. /account opens sign-in).
	beforeNavigate(() => ui.closeAll());
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<!-- Link previews (WhatsApp, Instagram, iMessage, X…). Product and article pages pass their own title and photo. -->
	<meta property="og:site_name" content={site.name} />
	<meta property="og:type" content={page.data.og?.type ?? 'website'} />
	<meta property="og:title" content={page.data.og?.title ?? `${site.name} — ${site.tagline}`} />
	<meta property="og:description" content={page.data.og?.description || site.description} />
	<meta property="og:image" content={absolute(page.data.og?.image || site.home.hero.image || heroBg)} />
	<meta property="og:url" content={page.url.origin + page.url.pathname} />
	<meta name="twitter:card" content="summary_large_image" />
	<link rel="canonical" href={page.url.origin + page.url.pathname} />
</svelte:head>

{@render children()}

<CartDrawer />
<SearchOverlay />
<AuthModal />
<DemoBanner />
