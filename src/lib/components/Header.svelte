<script lang="ts">
	import { site } from '#lib/site.ts';
	import logo from '#lib/assets/Logo.svg';
	import userIcon from '#lib/assets/user_icon.svg';
	import searchIcon from '#lib/assets/search_icon.svg';
	import cartIcon from '#lib/assets/cart_icon.svg';
	import { cart } from '#lib/cart.svelte.ts';
	import { account } from '#lib/account.svelte.ts';
	import { ui } from '#lib/ui.svelte.ts';

	/** Always show the solid bar, for pages without a dark hero under the header. */
	let { solid = false }: { solid?: boolean } = $props();

	type NavItem = { label: string; href: string; children?: { label: string; href: string }[] };

	const nav: NavItem[] = [
		{
			label: 'Shop',
			href: '/shop',
			children: [
				{ label: 'Shop All', href: '/shop' },
				{ label: 'Wigs', href: '/shop?category=wigs' },
				{ label: 'Bundles', href: '/shop?category=bundles' },
				{ label: 'Closures & Frontals', href: '/shop?category=closures' },
				{ label: 'Hair Care', href: '/shop?category=hair-care' }
			]
		},
		{
			label: 'Collections',
			href: '/collections',
			children: [
				{ label: 'All Collections', href: '/collections' },
				{ label: 'Straight', href: '/collections/straight' },
				{ label: 'Body Wave', href: '/collections/body-wave' },
				{ label: 'Water Wave', href: '/collections/water-wave' },
				{ label: 'Curly', href: '/collections/curly' },
				{ label: 'Kinky Curly', href: '/collections/kinky-curly' }
			]
		},
		{ label: 'About', href: '/about' },
		{ label: 'Contact', href: '/contact' }
	];

	let openMenu = $state<string | null>(null);
	let mobileOpen = $state(false);
	let scrollY = $state(0);
	const scrolled = $derived(scrollY > 24);

	function toggle(label: string) {
		openMenu = openMenu === label ? null : label;
	}

	function close() {
		openMenu = null;
		mobileOpen = false;
	}

	function onWindowClick(e: MouseEvent) {
		if (!(e.target as Element).closest('.dropdown')) openMenu = null;
	}
</script>

<svelte:window
	bind:scrollY
	onclick={onWindowClick}
	onkeydown={(e) => e.key === 'Escape' && close()}
/>

<header class="header" class:scrolled={solid || scrolled || mobileOpen}>
	<button
		class="burger"
		aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
		aria-expanded={mobileOpen}
		aria-controls="site-nav"
		onclick={() => (mobileOpen = !mobileOpen)}
	>
		<span></span><span></span><span></span>
	</button>

	<nav id="site-nav" class="nav" class:open={mobileOpen} aria-label="Main">
		<ul>
			{#each nav as item (item.label)}
				<li class:dropdown={item.children}>
					{#if item.children}
						<button
							class="nav-link"
							aria-expanded={openMenu === item.label}
							onclick={() => toggle(item.label)}
						>
							{item.label}
							<svg class="chev" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
								<path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
							</svg>
						</button>
						{#if openMenu === item.label}
							<ul class="menu">
								{#each item.children as child (child.label)}
									<li><a href={child.href} onclick={close}>{child.label}</a></li>
								{/each}
							</ul>
						{/if}
					{:else}
						<a class="nav-link" href={item.href} onclick={close}>{item.label}</a>
					{/if}
				</li>
			{/each}
		</ul>
	</nav>

	<a class="logo" href="/" aria-label="{site.name} — home">
		<img src={logo} alt="" width="183" height="44" />
	</a>

	<div class="actions">
		<a
			class="account"
			href="/account"
			aria-label={account.user ? `Account, signed in as ${account.user.name}` : 'Sign in'}
			aria-haspopup={account.user ? undefined : 'dialog'}
			onclick={(e) => {
				// Signed out: open the sign-in modal instead of leaving the page.
				if (!account.user) {
					e.preventDefault();
					ui.openAuth();
				}
			}}
		>
			<img src={userIcon} alt="" width="26" height="26" />
			{#if account.user}<span class="signed-in" aria-hidden="true"></span>{/if}
		</a>
		<button aria-label="Search" aria-haspopup="dialog" onclick={() => ui.openSearch()}>
			<img src={searchIcon} alt="" width="26" height="26" />
		</button>
		<!-- Link fallback to /cart; with JS it opens the drawer instead. -->
		<a
			class="cart"
			href="/cart"
			aria-haspopup="dialog"
			aria-label={cart.count ? `Cart, ${cart.count} items` : 'Cart'}
			onclick={(e) => {
				e.preventDefault();
				ui.openCart();
			}}
		>
			<img src={cartIcon} alt="" width="26" height="26" />
			{#if cart.count}
				<span class="cart-count" aria-hidden="true">{cart.count > 99 ? '99+' : cart.count}</span>
			{/if}
		</a>
	</div>
</header>

<style>
	.header {
		position: fixed;
		inset: 0 0 auto;
		background: transparent;
		transition:
			background-color 0.35s var(--ease-out),
			box-shadow 0.35s var(--ease-out),
			min-height 0.35s var(--ease-out);
		z-index: 10;
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		padding: 16px var(--gutter);
		min-height: 80px;
	}

	/* Solid bar once the page scrolls past the top of the hero. */
	.header.scrolled {
		min-height: 68px;
		background-color: rgba(28, 20, 40, 0.88);
		backdrop-filter: blur(14px);
		-webkit-backdrop-filter: blur(14px);
		box-shadow: 0 1px 0 rgba(255, 255, 255, 0.08), 0 8px 24px rgba(0, 0, 0, 0.18);
	}

	/* ---------- Nav ---------- */

	.nav ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.nav > ul {
		display: flex;
		align-items: center;
		gap: clamp(24px, 2.6vw, 40px);
	}

	.nav-link {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 18px;
		font-weight: 300;
		letter-spacing: 0.01em;
		transition: opacity 0.2s;
	}

	.nav-link:hover {
		opacity: 0.75;
	}

	.chev {
		transition: transform 0.25s var(--ease-out);
	}

	[aria-expanded='true'] .chev {
		transform: rotate(180deg);
	}

	.dropdown {
		position: relative;
	}

	.menu {
		position: absolute;
		top: calc(100% + 12px);
		left: -16px;
		min-width: 200px;
		padding: 8px !important;
		background: rgba(20, 16, 28, 0.82);
		backdrop-filter: blur(14px);
		-webkit-backdrop-filter: blur(14px);
		border: 1px solid rgba(255, 255, 255, 0.12);
		border-radius: 12px;
		animation: drop 0.2s var(--ease-out);
	}

	.menu a {
		display: block;
		padding: 10px 12px;
		border-radius: 8px;
		font-size: 16px;
		font-weight: 300;
	}

	.menu a:hover {
		background: rgba(255, 255, 255, 0.08);
	}

	@keyframes drop {
		from {
			opacity: 0;
			transform: translateY(-6px);
		}
	}

	/* ---------- Logo & actions ---------- */

	.logo {
		grid-column: 2;
		display: block;
	}

	.logo img {
		display: block;
		width: clamp(140px, 12vw, 183px);
		height: auto;
	}

	.actions {
		grid-column: 3;
		justify-self: end;
		display: flex;
		align-items: center;
		gap: 26px;
	}

	.actions a,
	.actions button {
		display: grid;
		place-items: center;
		transition: opacity 0.2s;
	}

	.actions a:hover,
	.actions button:hover {
		opacity: 0.75;
	}

	.cart,
	.account {
		position: relative;
	}

	.signed-in {
		position: absolute;
		right: -2px;
		bottom: 0;
		width: 9px;
		height: 9px;
		border: 2px solid var(--plum);
		border-radius: 50%;
		background: var(--lime);
	}

	.cart-count {
		position: absolute;
		top: -6px;
		right: -8px;
		display: grid;
		place-items: center;
		min-width: 18px;
		height: 18px;
		padding: 0 5px;
		border-radius: 999px;
		background: var(--lime);
		color: var(--ink);
		font-family: var(--font-ui);
		font-size: 11px;
		font-weight: 600;
		animation: pop 0.3s var(--ease-out);
	}

	@keyframes pop {
		from {
			transform: scale(0.4);
		}
	}

	.burger {
		display: none;
	}

	/* ---------- Mobile ---------- */

	@media (max-width: 860px) {
		.header {
			grid-template-columns: auto 1fr auto;
			gap: 12px;
			min-height: 68px;
		}

		.logo {
			justify-self: center;
		}

		.logo img {
			width: 130px;
		}

		.actions {
			gap: 14px;
		}

		.actions img {
			width: 22px;
			height: 22px;
		}

		.burger {
			display: grid;
			gap: 5px;
			width: 28px;
			padding: 4px 2px;
		}

		.burger span {
			display: block;
			height: 1.5px;
			background: var(--white);
			border-radius: 2px;
			transition: transform 0.25s var(--ease-out), opacity 0.2s;
		}

		.burger[aria-expanded='true'] span:nth-child(1) {
			transform: translateY(6.5px) rotate(45deg);
		}
		.burger[aria-expanded='true'] span:nth-child(2) {
			opacity: 0;
		}
		.burger[aria-expanded='true'] span:nth-child(3) {
			transform: translateY(-6.5px) rotate(-45deg);
		}

		.nav {
			position: absolute;
			top: 100%;
			left: 16px;
			right: 16px;
			display: none;
			padding: 12px;
			background: rgba(20, 16, 28, 0.9);
			backdrop-filter: blur(14px);
			-webkit-backdrop-filter: blur(14px);
			border: 1px solid rgba(255, 255, 255, 0.12);
			border-radius: 14px;
		}

		.nav.open {
			display: block;
			animation: drop 0.2s var(--ease-out);
		}

		.nav > ul {
			flex-direction: column;
			align-items: stretch;
			gap: 0;
		}

		.nav-link {
			width: 100%;
			justify-content: space-between;
			padding: 12px;
		}

		.menu {
			position: static;
			min-width: 0;
			margin: 0 0 6px !important;
			background: rgba(255, 255, 255, 0.05);
			border: 0;
			backdrop-filter: none;
		}
	}

	@media (max-width: 380px) {
		.logo img {
			width: 110px;
		}
		.actions {
			gap: 10px;
		}
	}
</style>
