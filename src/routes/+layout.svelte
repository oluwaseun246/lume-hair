<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { beforeNavigate } from '$app/navigation';
	import favicon from '#lib/assets/favicon.svg';
	import CartDrawer from '#lib/components/CartDrawer.svelte';
	import SearchOverlay from '#lib/components/SearchOverlay.svelte';
	import AuthModal from '#lib/components/AuthModal.svelte';
	import { cart } from '#lib/cart.svelte.ts';
	import { account } from '#lib/account.svelte.ts';
	import { orders } from '#lib/orders.svelte.ts';
	import { ui } from '#lib/ui.svelte.ts';
	import { applySettings } from '#lib/site.ts';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	// Store details saved in /admin → Settings, applied before any page renders (also during SSR).
	// svelte-ignore state_referenced_locally
	applySettings(data.settings);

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
</svelte:head>

{@render children()}

<CartDrawer />
<SearchOverlay />
<AuthModal />
