<!-- Order confirmation: /checkout/success?order=LH-12345 (also used as the order detail page). -->
<script lang="ts">
	import { site } from '#lib/site.ts';
	import { page } from '$app/state';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import Button from '#lib/components/Button.svelte';
	import { orders, shippingMethods, deliveryWindow } from '#lib/orders.svelte.ts';
	import { account } from '#lib/account.svelte.ts';
	import { money } from '#lib/components/cart/format.ts';
	import { cart } from '#lib/cart.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const order = $derived(orders.find(page.url.searchParams.get('order') ?? ''));
	const placed = $derived(order ? new Date(order.placedAt) : null);

	// Back from Stripe's payment page: ask the server whether the payment went through.
	const sessionId = $derived(page.url.searchParams.get('session_id'));
	let checking = $state(false);
	let failed = $state(false);
	let checkedFor = '';

	$effect(() => {
		if (!sessionId || !order || !cart.ready || checkedFor === sessionId) return;
		checkedFor = sessionId;
		const id = order.id;
		checking = true;
		fetch(`/api/checkout/session?id=${encodeURIComponent(sessionId)}`)
			.then((r) => (r.ok ? r.json() : null))
			.then((s: { paid: boolean; status: string; paymentIntent: string | null } | null) => {
				if (s?.paid) {
					orders.markPaid(id, s.paymentIntent ?? undefined);
					cart.clear();
				} else if (s?.status === 'expired') {
					orders.remove(id);
					failed = true;
				}
				// Still open or unknown: leave it as "Awaiting payment".
			})
			.catch(() => {})
			.finally(() => (checking = false));
	});
</script>

<svelte:head>
	<title>{order ? `Order ${order.id}` : 'Order'} — {site.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<Header solid />

<main class="success">
	{#if !orders.ready || checking || (!order && orders.syncing)}
		<section class="missing">
			<h1>Confirming your payment…</h1>
			<p>This only takes a moment.</p>
		</section>
	{:else if failed}
		<section class="missing">
			<h1>Payment didn't go through</h1>
			<p>Your card wasn't charged and your cart is still saved. Please try again or use another payment method.</p>
			<Button href="/checkout">Return to Checkout</Button>
		</section>
	{:else if !order}
		<section class="missing">
			<h1>Order not found</h1>
			<p>We couldn't find that order on this device.</p>
			<Button href="/shop">Continue Shopping</Button>
		</section>
	{:else}
		<section class="head">
			<span class="tick" aria-hidden="true">
				<svg width="30" height="30" viewBox="0 0 28 28">
					<path d="M7 14.5l4.5 4.5L21 9.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
				</svg>
			</span>
			<p class="order-id">Order {order.id}</p>
			<h1>Thank you, {order.address.firstName}!</h1>
			{#if order.status === 'Awaiting payment'}
				<p class="lead">
					We're waiting for your payment to be confirmed. This usually takes a moment; we'll email
					<strong>{order.email}</strong> as soon as it does.
				</p>
			{:else}
				<p class="lead">
					Your order is confirmed and being prepared.
					{order.payment === 'stripe' ? 'Your receipt will be emailed to' : 'Updates will go to'}
					<strong>{order.email}</strong>.
				</p>
			{/if}
			{#if !data.stripeMode}
				<p class="test-note">Test mode: no payment was taken.</p>
			{/if}
		</section>

		<div class="layout">
			<div class="details">
				<div class="card status">
					<div>
						<p class="label">Estimated delivery</p>
						<p class="value">{deliveryWindow(order.shipping, placed!)}</p>
					</div>
					<ol class="track" aria-label="Order progress">
						{#each ['Confirmed', 'Processing', 'Shipped', 'Delivered'] as step, i (step)}
							<li class:done={i <= 1} aria-current={i === 1 ? 'step' : undefined}>
								<span class="dot" aria-hidden="true"></span>{step}
							</li>
						{/each}
					</ol>
				</div>

				<div class="card info">
					<div>
						<p class="label">Shipping to</p>
						<address>
							{order.address.firstName} {order.address.lastName}<br />
							{order.address.address1}{order.address.address2 ? `, ${order.address.address2}` : ''}<br />
							{order.address.city}{order.address.region ? `, ${order.address.region}` : ''} {order.address.postalCode}<br />
							{order.address.country}
						</address>
					</div>
					<div>
						<p class="label">Delivery</p>
						<p>{shippingMethods[order.shipping].label} · {shippingMethods[order.shipping].time}</p>
						<p class="label spaced">Payment</p>
						<p>{order.payment === 'stripe' ? 'Paid securely with Stripe' : order.payment === 'card' ? 'Credit or debit card' : 'PayPal'}</p>
					</div>
				</div>

				<div class="actions">
					<Button href="/shop" size="lg">Continue Shopping</Button>
					{#if account.user}
						<a class="outline" href="/account?tab=orders">View my orders</a>
					{/if}
				</div>
			</div>

			<aside class="card summary" aria-labelledby="sum-title">
				<h2 id="sum-title">Order summary</h2>
				<ul class="lines">
					{#each order.lines as line (line.key)}
						<li>
							<img src={line.image} alt="" width="56" height="70" />
							<span class="l-text">
								<a href="/shop/{line.id}">{line.name}</a>
								<span class="l-opts">
									Qty {line.qty}{Object.keys(line.options).length ? ` · ${Object.values(line.options).join(' · ')}` : ''}
								</span>
							</span>
							<span>{money(line.price * line.qty)}</span>
						</li>
					{/each}
				</ul>
				<dl class="totals">
					<div><dt>Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
					{#if order.discount}
						<div><dt>Discount{order.promo ? ` (${order.promo})` : ''}</dt><dd>−{money(order.discount)}</dd></div>
					{/if}
					<div><dt>Shipping</dt><dd>{order.shippingCost ? money(order.shippingCost) : 'Free'}</dd></div>
					<div class="grand"><dt>Total</dt><dd>{money(order.total)}</dd></div>
				</dl>
			</aside>
		</div>
	{/if}
</main>

<Footer />

<style>
	.success {
		background: var(--paper);
		color: var(--text-dark);
		padding: calc(68px + clamp(40px, 5vw, 72px)) var(--section-x) var(--section-y);
	}


	.missing,
	.head {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
	}

	.missing {
		gap: 12px;
		min-height: 50vh;
		justify-content: center;
	}

	.missing p {
		margin: 0 0 12px;
		color: var(--text-muted);
	}

	.tick {
		display: grid;
		place-items: center;
		width: 72px;
		height: 72px;
		border-radius: 50%;
		background: var(--ink);
		color: var(--lime);
		animation: pop 0.5s var(--ease-out);
	}

	@keyframes pop {
		from {
			transform: scale(0.6);
			opacity: 0;
		}
	}

	.order-id {
		margin: 20px 0 0;
		font-family: var(--font-ui);
		font-size: 14px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--accent);
	}

	h1 {
		margin: 10px 0 0;
		font-family: var(--font-ui);
		font-size: clamp(32px, 3.4vw, 48px);
		font-weight: 500;
		letter-spacing: -0.02em;
	}

	.lead {
		max-width: 520px;
		margin: 12px 0 0;
		font-size: 18px;
		line-height: 1.5;
		color: var(--text-muted);
	}

	.test-note {
		margin: 16px 0 0;
		padding: 6px 14px;
		border-radius: 999px;
		background: var(--lime);
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 500;
	}

	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 400px;
		gap: 24px;
		max-width: 1100px;
		margin: clamp(40px, 5vw, 64px) auto 0;
		align-items: start;
	}

	.details {
		display: grid;
		gap: 24px;
	}

	.card {
		padding: clamp(22px, 2.4vw, 32px);
		border: 1px solid #ece9e5;
		border-radius: 16px;
	}

	.label {
		margin: 0 0 6px;
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.label.spaced {
		margin-top: 18px;
	}

	.value {
		margin: 0;
		font-family: var(--font-ui);
		font-size: 22px;
		font-weight: 500;
	}

	.track {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		margin: 24px 0 0;
		padding: 0;
		list-style: none;
		font-family: var(--font-ui);
		font-size: 14px;
		color: var(--text-muted);
	}

	.track li {
		position: relative;
		display: grid;
		gap: 10px;
	}

	/* Progress line behind the dots. */
	.track li::before {
		content: '';
		position: absolute;
		top: 6px;
		left: 0;
		right: 0;
		height: 2px;
		background: #e4e0db;
		z-index: 0;
	}

	.track li.done::before {
		background: var(--ink);
	}

	.track li:first-child::before {
		left: 7px;
	}

	.track li:last-child::before {
		right: calc(100% - 7px);
	}

	.dot {
		position: relative;
		z-index: 1;
		width: 14px;
		height: 14px;
		border: 2px solid #d6d1cb;
		border-radius: 50%;
		background: var(--white);
	}

	.done {
		color: var(--text-dark);
	}

	.done .dot {
		border-color: var(--ink);
		background: var(--ink);
	}

	[aria-current='step'] .dot {
		background: var(--lime);
	}

	.info {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 24px;
	}

	.info p,
	address {
		margin: 0;
		font-style: normal;
		font-size: 16px;
		line-height: 1.6;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}

	.outline {
		display: inline-grid;
		place-items: center;
		height: 50px;
		padding: 0 22px;
		border: 1px solid #dcd8d3;
		border-radius: 12px;
		font-size: 18px;
		transition: border-color 0.2s;
	}

	.outline:hover {
		border-color: var(--text-dark);
	}

	.summary {
		background: #f7f5f2;
		border: 0;
	}

	.summary h2 {
		margin: 0 0 18px;
		font-family: var(--font-ui);
		font-size: 20px;
		font-weight: 500;
	}

	.lines {
		display: grid;
		gap: 14px;
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: var(--font-ui);
		font-size: 15px;
	}

	.lines li {
		display: flex;
		align-items: center;
		gap: 14px;
	}

	.lines img {
		width: 48px;
		height: 60px;
		object-fit: cover;
		border-radius: 6px;
	}

	.l-text {
		flex: 1;
		display: grid;
		gap: 2px;
	}

	.l-text a:hover {
		color: var(--accent);
	}

	.l-opts {
		font-size: 13px;
		color: var(--text-muted);
	}

	.totals {
		margin: 20px 0 0;
		padding-top: 12px;
		border-top: 1px solid #e4e0db;
		font-family: var(--font-ui);
		font-size: 15px;
	}

	.totals div {
		display: flex;
		justify-content: space-between;
		padding: 7px 0;
	}

	.totals dt {
		color: var(--text-muted);
	}

	.totals dd {
		margin: 0;
	}

	.grand {
		font-size: 18px;
		font-weight: 600;
	}

	.grand dt {
		color: var(--text-dark);
	}

	@media (prefers-reduced-motion: reduce) {
		.tick {
			animation: none;
		}
	}

	@media (max-width: 900px) {
		.layout {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 560px) {
		.info {
			grid-template-columns: 1fr;
		}

		.track {
			font-size: 12px;
		}
	}
</style>
