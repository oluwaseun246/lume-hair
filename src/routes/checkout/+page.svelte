<!--
	Checkout: contact, shipping address, delivery, payment + order summary.

	With STRIPE_SECRET_KEY set: on submit the server (/api/checkout) re-prices the cart and creates a
	Stripe Checkout Session, and the shopper pays on Stripe's hosted page, then returns to
	/checkout/success. Without it (test mode): no payment is taken; the order is saved on this device.
-->
<script lang="ts">
	import { site } from '#lib/site.ts';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import logo from '#lib/assets/Logo.svg';
	import { cart } from '#lib/cart.svelte.ts';
	import { account } from '#lib/account.svelte.ts';
	import { ui } from '#lib/ui.svelte.ts';
	import {
		orders,
		shippingMethods,
		deliveryWindow,
		type Address,
		type ShippingMethodId
	} from '#lib/orders.svelte.ts';
	import { money } from '#lib/components/cart/format.ts';
	import { submitForm } from '#lib/forms.ts';
	import { methodsFor, discountFor, promoPercent, domesticCountry } from '#lib/pricing.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const stripeEnabled = $derived(data.stripeMode !== null);

	const countries = ['United States', 'Canada', 'United Kingdom', 'Nigeria', 'Ghana', 'South Africa', 'Other'];

	// ---------- Form state ----------

	let email = $state('');
	let newsletter = $state(true);
	let address = $state<Address>({
		firstName: '',
		lastName: '',
		address1: '',
		address2: '',
		city: '',
		region: '',
		postalCode: '',
		country: 'United States',
		phone: ''
	});
	let shipping = $state<ShippingMethodId>('standard');
	let payment = $state<'card' | 'paypal'>('card');
	let errors = $state<Record<string, string>>({});
	let placing = $state(false);

	// Prefill from the signed-in account.
	$effect.pre(() => {
		const u = account.user;
		if (!u) return;
		if (!email) email = u.email;
		if (!address.firstName && !address.lastName) {
			const [first, ...rest] = u.name.split(' ');
			address.firstName = first;
			address.lastName = rest.join(' ');
		}
	});

	const domestic = $derived(address.country === domesticCountry());
	const methods = $derived<ShippingMethodId[]>(methodsFor(address.country));
	// Keep the chosen method valid when the country changes.
	$effect.pre(() => {
		if (!methods.includes(shipping)) shipping = methods[0];
	});

	// ---------- Promo ----------

	let promoInput = $state('');
	let promo = $state<string | null>(null);
	let promoError = $state('');

	function applyPromo() {
		const code = promoInput.trim().toUpperCase();
		if (!code) return;
		if (promoPercent(code)) {
			promo = code;
			promoError = '';
			promoInput = '';
		} else {
			promoError = 'That code isn’t valid.';
		}
	}

	// ---------- Totals ----------

	const discount = $derived(discountFor(cart.subtotal, promo));
	const shippingCost = $derived(shippingMethods[shipping].price(cart.subtotal));
	const total = $derived(cart.subtotal - discount + shippingCost);

	// ---------- Submit ----------

	const required: [keyof Address | 'email', string][] = [
		['email', 'Please enter your email.'],
		['firstName', 'Please enter your first name.'],
		['lastName', 'Please enter your last name.'],
		['address1', 'Please enter your address.'],
		['city', 'Please enter your city.'],
		['postalCode', 'Please enter your postal code.']
	];

	function validate() {
		const e: Record<string, string> = {};
		for (const [field, msg] of required) {
			const value = field === 'email' ? email : address[field];
			if (!value.trim()) e[field] = msg;
		}
		if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Please enter a valid email address.';
		errors = e;
		return Object.keys(e).length === 0;
	}

	// ---------- Back from Stripe without paying ----------

	let canceledNotice = $state(false);
	$effect(() => {
		const canceled = page.url.searchParams.get('canceled');
		if (!canceled || !orders.ready) return;
		const order = orders.find(canceled);
		if (order?.status === 'Awaiting payment') orders.remove(canceled);
		canceledNotice = true;
		const clean = new URL(page.url.href);
		clean.searchParams.delete('canceled');
		goto(clean.pathname + clean.search, { replace: true, reset: false });
	});

	// ---------- Submit ----------

	function orderPayload() {
		return {
			email: email.trim().toLowerCase(),
			address: $state.snapshot(address),
			shipping,
			lines: $state.snapshot(cart.lines),
			subtotal: cart.subtotal,
			discount,
			promo: promo ?? undefined,
			shippingCost,
			total
		};
	}

	function finish(orderId: string) {
		const optInEmail = email.trim().toLowerCase();
		cart.clear();
		if (newsletter) submitForm('checkout-newsletter', { email: optInEmail }).catch(() => {});
		return goto(`/checkout/success?order=${orderId}`);
	}

	let paymentError = $state('');

	async function placeOrder(e: SubmitEvent) {
		e.preventDefault();
		paymentError = '';
		canceledNotice = false;
		if (!validate()) {
			document.getElementById(`co-${Object.keys(errors)[0]}`)?.focus();
			return;
		}

		placing = true;
		try {
			if (!stripeEnabled) {
				// Test mode: stand-in for the payment round trip.
				await new Promise((r) => setTimeout(r, 900));
				const order = orders.place({ ...orderPayload(), payment });
				await finish(order.id);
				return;
			}

			// Server re-prices the cart and creates Stripe's payment page.
			const res = await fetch('/api/checkout', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					lines: cart.lines.map((l) => ({ id: l.id, options: l.options, qty: l.qty })),
					shipping,
					promo,
					email: email.trim(),
					address
				})
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok || !data.url) throw new Error(data.message ?? 'Could not start payment. Please try again.');

			// Save the order on this device so the confirmation page can show it when Stripe sends them back.
			orders.place({ ...orderPayload(), ...data.totals, payment: 'stripe' }, { id: data.orderId, status: 'Awaiting payment' });
			if (newsletter) submitForm('checkout-newsletter', { email: email.trim().toLowerCase() }).catch(() => {});
			window.location.assign(data.url);
			// Keep the button busy while the browser leaves for Stripe.
			await new Promise(() => {});
		} catch (err) {
			paymentError = err instanceof Error ? err.message : 'Payment failed. Please try again.';
		} finally {
			placing = false;
		}
	}

	/** Clear a field's error as soon as the shopper edits it. */
	function clearError(e: Event) {
		const id = (e.target as HTMLElement).id;
		if (id.startsWith('co-')) {
			const key = id.slice(3);
			if (errors[key]) errors = { ...errors, [key]: '' };
		}
	}
</script>

<svelte:head>
	<title>Checkout — {site.name}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#if !stripeEnabled}
	<p class="test-banner" role="note">Test mode: no payment is taken and no real order is created.</p>
{:else if data.stripeMode === 'test'}
	<p class="test-banner" role="note">Stripe test mode: on the payment page use card 4242 4242 4242 4242, any future date and any CVC.</p>
{/if}

<header class="co-header">
	<a class="back" href="/cart">
		<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
			<path d="M13 8H3M7 4 3 8l4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
		</svg>
		<span>Back to cart</span>
	</a>
	<a class="logo" href="/" aria-label="{site.name} — home"><img src={logo} alt="" width="160" height="38" /></a>
	<p class="secure">
		<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
			<rect x="3" y="7" width="10" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4" />
			<path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.4" />
		</svg>
		<span>Secure checkout</span>
	</p>
</header>

<main class="checkout">
	{#if !cart.ready}
		<div class="placeholder" aria-hidden="true"></div>
	{:else if !cart.lines.length}
		<section class="empty">
			<h1>Your cart is empty</h1>
			<p>Add something you love, then come back to check out.</p>
			<a class="primary" href="/shop">Continue shopping</a>
		</section>
	{:else}
		<form class="layout" novalidate onsubmit={placeOrder} oninput={clearError} onchange={clearError}>
			<div class="steps">
				<h1>Checkout</h1>

				<!-- 1. Contact -->
				<fieldset class="step">
					<legend><span class="num">1</span>Contact</legend>
					{#if !account.user}
						<p class="have-account">
							Have an account? <button type="button" onclick={() => ui.openAuth()}>Sign in</button> for faster checkout.
						</p>
					{/if}
					<div class="field" class:invalid={errors.email}>
						<label for="co-email">Email</label>
						<input id="co-email" type="email" autocomplete="email" bind:value={email} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'err-email' : undefined} />
						{#if errors.email}<p class="error" id="err-email">{errors.email}</p>{/if}
					</div>
					<label class="check">
						<input type="checkbox" bind:checked={newsletter} />
						<span>Email me about new collections and offers</span>
					</label>
				</fieldset>

				<!-- 2. Shipping address -->
				<fieldset class="step">
					<legend><span class="num">2</span>Shipping address</legend>
					<div class="grid">
						<div class="field span-2">
							<label for="co-country">Country / region</label>
							<select id="co-country" autocomplete="country-name" bind:value={address.country}>
								{#each countries as c (c)}<option>{c}</option>{/each}
							</select>
						</div>
						{#each [['firstName', 'First name', 'given-name'], ['lastName', 'Last name', 'family-name']] as [key, label, ac] (key)}
							<div class="field" class:invalid={errors[key]}>
								<label for="co-{key}">{label}</label>
								<input id="co-{key}" autocomplete={ac as AutoFill} bind:value={address[key as keyof Address]} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `err-${key}` : undefined} />
								{#if errors[key]}<p class="error" id="err-{key}">{errors[key]}</p>{/if}
							</div>
						{/each}
						<div class="field span-2" class:invalid={errors.address1}>
							<label for="co-address1">Address</label>
							<input id="co-address1" autocomplete="address-line1" bind:value={address.address1} aria-invalid={!!errors.address1} aria-describedby={errors.address1 ? 'err-address1' : undefined} />
							{#if errors.address1}<p class="error" id="err-address1">{errors.address1}</p>{/if}
						</div>
						<div class="field span-2">
							<label for="co-address2">Apartment, suite, etc. <span class="optional">(optional)</span></label>
							<input id="co-address2" autocomplete="address-line2" bind:value={address.address2} />
						</div>
						<div class="field" class:invalid={errors.city}>
							<label for="co-city">City</label>
							<input id="co-city" autocomplete="address-level2" bind:value={address.city} aria-invalid={!!errors.city} aria-describedby={errors.city ? 'err-city' : undefined} />
							{#if errors.city}<p class="error" id="err-city">{errors.city}</p>{/if}
						</div>
						<div class="field">
							<label for="co-region">{domestic ? 'State' : 'State / region'} <span class="optional">(optional)</span></label>
							<input id="co-region" autocomplete="address-level1" bind:value={address.region} />
						</div>
						<div class="field" class:invalid={errors.postalCode}>
							<label for="co-postalCode">{domestic ? 'ZIP code' : 'Postal code'}</label>
							<input id="co-postalCode" autocomplete="postal-code" bind:value={address.postalCode} aria-invalid={!!errors.postalCode} aria-describedby={errors.postalCode ? 'err-postalCode' : undefined} />
							{#if errors.postalCode}<p class="error" id="err-postalCode">{errors.postalCode}</p>{/if}
						</div>
						<div class="field">
							<label for="co-phone">Phone <span class="optional">(for delivery updates)</span></label>
							<input id="co-phone" type="tel" autocomplete="tel" bind:value={address.phone} />
						</div>
					</div>
				</fieldset>

				<!-- 3. Delivery -->
				<fieldset class="step">
					<legend><span class="num">3</span>Delivery</legend>
					<div class="options">
						{#each methods as id (id)}
							{@const m = shippingMethods[id]}
							{@const price = m.price(cart.subtotal)}
							<label class="option" class:selected={shipping === id}>
								<input type="radio" name="shipping" value={id} bind:group={shipping} />
								<span class="opt-main">
									<span class="opt-title">{m.label}</span>
									<span class="opt-sub">{m.time} · arrives {deliveryWindow(id)}</span>
								</span>
								<span class="opt-price">{price ? money(price) : 'Free'}</span>
							</label>
						{/each}
					</div>
				</fieldset>

				<!-- 4. Payment -->
				<fieldset class="step">
					<legend><span class="num">4</span>Payment</legend>
					<p class="step-note">All transactions are secure and encrypted.</p>
					{#if stripeEnabled}
						<div class="stripe-handoff">
							<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
								<rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" />
							</svg>
							<div>
								<p class="handoff-title">Pay securely with Stripe</p>
								<p>After you continue, you'll pay on Stripe's secure page by card, Apple Pay or Google Pay, then come straight back here.</p>
								<span class="cards" aria-label="Visa, Mastercard, American Express, Apple Pay, Google Pay">
									<span>VISA</span><span>MC</span><span>AMEX</span><span>Apple Pay</span><span>G Pay</span>
								</span>
							</div>
						</div>
					{:else}
						<div class="options">
							<label class="option" class:selected={payment === 'card'}>
								<input type="radio" name="payment" value="card" bind:group={payment} />
								<span class="opt-main"><span class="opt-title">Credit or debit card</span></span>
								<span class="cards" aria-label="Visa, Mastercard, American Express">
									<span>VISA</span><span>MC</span><span>AMEX</span>
								</span>
							</label>
							<label class="option" class:selected={payment === 'paypal'}>
								<input type="radio" name="payment" value="paypal" bind:group={payment} />
								<span class="opt-main"><span class="opt-title">PayPal</span></span>
							</label>
						</div>
						<div class="provider">
							<p>Test mode: add your Stripe keys to take real payments here.</p>
						</div>
					{/if}
				</fieldset>

				{#if canceledNotice}
					<p class="pay-notice" role="status">Payment was cancelled, so you haven't been charged. Your cart is saved: continue when you're ready.</p>
				{/if}
				{#if paymentError}
					<p class="pay-error" role="alert">{paymentError}</p>
				{/if}

				<button class="place" type="submit" disabled={placing} aria-busy={placing}>
					{#if placing}
						<span class="spinner" aria-hidden="true"></span> {stripeEnabled ? 'Opening secure payment…' : 'Placing order…'}
					{:else}
						{stripeEnabled ? 'Continue to payment' : 'Place order'} · {money(total)}
					{/if}
				</button>
				<p class="terms">
					By placing your order you agree to our <a href="/terms">Terms</a> and
					<a href="/privacy">Privacy Policy</a>.
				</p>
			</div>

			<!-- Summary -->
			<aside class="summary" aria-labelledby="summary-title">
				<h2 id="summary-title">Order summary</h2>
				<ul class="lines">
					{#each cart.lines as line (line.key)}
						<li>
							<span class="thumb">
								<img src={line.image} alt="" width="64" height="80" />
								<span class="qty" aria-label="Quantity {line.qty}">{line.qty}</span>
							</span>
							<span class="l-text">
								<span class="l-name">{line.name}</span>
								{#if Object.keys(line.options).length}
									<span class="l-opts">{Object.values(line.options).join(' · ')}</span>
								{/if}
							</span>
							<span class="l-price">{money(line.price * line.qty)}</span>
						</li>
					{/each}
				</ul>

				<!-- Discount code: buttons rather than a nested <form>, since it sits inside the checkout form. -->
				<div class="promo">
					{#if promo}
						<p class="promo-applied">
							<span>Code <strong>{promo}</strong> applied</span>
							<button type="button" onclick={() => (promo = null)}>Remove</button>
						</p>
					{:else}
						<div class="promo-row">
							<label class="sr-only" for="co-promo">Discount code</label>
							<input
								id="co-promo"
								placeholder="Discount code"
								bind:value={promoInput}
								onkeydown={(e) => {
									if (e.key === 'Enter') {
										e.preventDefault();
										applyPromo();
									}
								}}
							/>
							<button type="button" onclick={applyPromo}>Apply</button>
						</div>
						{#if promoError}<p class="error">{promoError}</p>{/if}
					{/if}
				</div>

				<dl class="totals">
					<div><dt>Subtotal</dt><dd>{money(cart.subtotal)}</dd></div>
					{#if discount}
						<div class="disc"><dt>Discount</dt><dd>−{money(discount)}</dd></div>
					{/if}
					<div><dt>Shipping</dt><dd>{shippingCost ? money(shippingCost) : 'Free'}</dd></div>
					<div class="grand"><dt>Total</dt><dd><span class="cur">USD</span> {money(total)}</dd></div>
				</dl>
			</aside>
		</form>
	{/if}
</main>

<footer class="co-footer">
	<a href="/support#returns">Returns</a>
	<a href="/support#shipping">Shipping</a>
	<a href="/privacy">Privacy</a>
	<a href="/terms">Terms</a>
	<a href="/contact">Contact</a>
</footer>

<style>
	.test-banner {
		margin: 0;
		padding: 8px 16px;
		background: var(--lime);
		color: var(--ink);
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 500;
		text-align: center;
	}

	/* ---------- Header ---------- */

	.co-header {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		padding: 18px var(--section-x);
		background: var(--plum);
		color: var(--white);
	}

	.back,
	.secure {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		margin: 0;
		font-family: var(--font-ui);
		font-size: 14px;
	}

	.back:hover {
		color: var(--lime);
	}

	.logo img {
		display: block;
		width: clamp(120px, 11vw, 160px);
		height: auto;
	}

	.secure {
		justify-self: end;
		color: rgba(255, 255, 255, 0.8);
	}

	/* ---------- Page ---------- */

	.checkout {
		background: var(--paper);
		color: var(--text-dark);
		min-height: 70vh;
	}

	.placeholder {
		min-height: 70vh;
	}

	.empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
		padding: clamp(64px, 10vw, 140px) 24px;
		text-align: center;
	}

	.empty p {
		margin: 0 0 16px;
		color: var(--text-muted);
	}

	.primary {
		display: inline-grid;
		place-items: center;
		height: 50px;
		padding: 0 24px;
		border-radius: 12px;
		background: var(--lime);
		color: var(--ink);
		font-size: 18px;
	}

	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(320px, 440px);
		min-height: 80vh;
	}

	.steps {
		width: 100%;
		max-width: 680px;
		margin-left: auto;
		padding: clamp(32px, 4vw, 56px) clamp(20px, 4vw, 64px) var(--section-y);
	}

	h1 {
		margin: 0;
		font-family: var(--font-ui);
		font-size: clamp(30px, 2.8vw, 40px);
		font-weight: 500;
		letter-spacing: -0.02em;
	}

	.step {
		margin: 36px 0 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}

	legend {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 18px;
		padding: 0;
		font-family: var(--font-ui);
		font-size: 20px;
		font-weight: 500;
	}

	.num {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		border-radius: 50%;
		background: var(--ink);
		color: var(--lime);
		font-size: 14px;
	}

	.have-account,
	.step-note {
		margin: -6px 0 16px;
		font-size: 15px;
		color: var(--text-muted);
	}

	.have-account button {
		color: var(--text-dark);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 16px;
	}

	.span-2 {
		grid-column: span 2;
	}

	.field {
		display: grid;
		gap: 8px;
		align-content: start;
	}

	label {
		font-family: var(--font-ui);
		font-size: 14px;
		font-weight: 500;
	}

	.optional {
		font-weight: 400;
		color: var(--text-muted);
	}

	input:not([type='checkbox']):not([type='radio']),
	select {
		width: 100%;
		padding: 13px 16px;
		border: 1px solid #dcd8d3;
		border-radius: 10px;
		background: var(--white);
		font-family: var(--font-ui);
		font-size: 16px;
		color: var(--text-dark);
		transition:
			border-color 0.2s,
			box-shadow 0.2s;
	}

	select {
		appearance: none;
		padding-right: 40px;
		background: var(--white)
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M3 4.5 6 7.5 9 4.5' fill='none' stroke='%230d0d0f' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")
			no-repeat right 16px center;
	}

	input:focus,
	select:focus {
		outline: none;
		border-color: var(--ink) !important;
		box-shadow: 0 0 0 3px rgba(17, 16, 19, 0.08);
	}

	.invalid input {
		border-color: var(--accent) !important;
	}

	.error {
		margin: 0;
		font-size: 14px;
		color: #c4432a;
	}

	.check {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-top: 14px;
		font-weight: 400;
		font-size: 15px;
		cursor: pointer;
	}

	.check input {
		width: 18px;
		height: 18px;
		accent-color: var(--ink);
	}

	/* ---------- Radio option cards ---------- */

	.options {
		display: grid;
		border: 1px solid #dcd8d3;
		border-radius: 12px;
		overflow: hidden;
	}

	.option {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 16px 18px;
		font-weight: 400;
		cursor: pointer;
		transition: background 0.15s;
	}

	.option + .option {
		border-top: 1px solid #dcd8d3;
	}

	.option.selected {
		background: #f7f5f2;
	}

	.option input {
		width: 18px;
		height: 18px;
		margin: 0;
		accent-color: var(--ink);
	}

	.opt-main {
		flex: 1;
		display: grid;
		gap: 2px;
	}

	.opt-title {
		font-size: 16px;
		font-weight: 500;
	}

	.opt-sub {
		font-size: 14px;
		color: var(--text-muted);
	}

	.opt-price {
		font-weight: 600;
	}

	.cards {
		display: flex;
		gap: 6px;
	}

	.cards span {
		padding: 3px 6px;
		border: 1px solid #dcd8d3;
		border-radius: 4px;
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.04em;
		color: var(--text-muted);
	}

	.provider {
		margin-top: 12px;
		padding: 18px;
		border-radius: 12px;
		background: #f7f5f2;
		font-size: 15px;
		line-height: 1.5;
		color: var(--text-muted);
	}

	.provider p {
		margin: 0;
	}

	.stripe-handoff {
		display: flex;
		gap: 14px;
		padding: 18px;
		border: 1px solid #dcd8d3;
		border-radius: 12px;
		background: #f7f5f2;
		font-size: 15px;
		line-height: 1.5;
		color: var(--text-muted);
	}

	.stripe-handoff > svg {
		flex: none;
		margin-top: 2px;
		color: var(--text-dark);
	}

	.stripe-handoff p {
		margin: 0;
	}

	.stripe-handoff .handoff-title {
		margin-bottom: 4px;
		font-weight: 500;
		color: var(--text-dark);
	}

	.stripe-handoff .cards {
		flex-wrap: wrap;
		margin-top: 12px;
	}

	.stripe-handoff .cards span {
		background: var(--white);
	}

	.pay-notice {
		margin: 28px 0 0;
		padding: 12px 16px;
		border-radius: 10px;
		background: #f3f1ee;
		font-size: 15px;
		color: var(--text-dark);
	}

	.pay-error {
		margin: 28px 0 0;
		padding: 12px 16px;
		border-radius: 10px;
		background: #fbe7e1;
		font-size: 15px;
		color: #9b3420;
	}

	/* ---------- Place order ---------- */

	.place {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		width: 100%;
		height: 58px;
		margin-top: 36px;
		border-radius: 12px;
		background: var(--lime);
		color: var(--ink);
		font-size: 19px;
		transition:
			background 0.2s,
			transform 0.2s var(--ease-out);
	}

	.place:hover:not(:disabled) {
		background: var(--lime-hover);
	}

	.place:active:not(:disabled) {
		transform: scale(0.99);
	}

	.place:disabled {
		cursor: progress;
		opacity: 0.8;
	}

	.spinner {
		width: 18px;
		height: 18px;
		border: 2px solid rgba(17, 16, 19, 0.25);
		border-top-color: var(--ink);
		border-radius: 50%;
		animation: spin 0.8s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.terms {
		margin: 14px 0 0;
		font-size: 14px;
		color: var(--text-muted);
		text-align: center;
	}

	.terms a {
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	/* ---------- Summary ---------- */

	.summary {
		padding: clamp(32px, 4vw, 56px) clamp(20px, 3vw, 48px);
		background: #f7f5f2;
		border-left: 1px solid #ece9e5;
	}

	.summary h2 {
		margin: 0 0 20px;
		font-family: var(--font-ui);
		font-size: 20px;
		font-weight: 500;
	}

	.lines {
		display: grid;
		gap: 16px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.lines li {
		display: flex;
		align-items: center;
		gap: 14px;
	}

	.thumb {
		position: relative;
		flex: none;
	}

	.thumb img {
		display: block;
		width: 56px;
		height: 70px;
		object-fit: cover;
		border-radius: 8px;
		background: #eeeae8;
	}

	.qty {
		position: absolute;
		top: -8px;
		right: -8px;
		display: grid;
		place-items: center;
		min-width: 22px;
		height: 22px;
		padding: 0 6px;
		border-radius: 999px;
		background: var(--ink);
		color: var(--lime);
		font-family: var(--font-ui);
		font-size: 12px;
	}

	.l-text {
		flex: 1;
		display: grid;
		gap: 2px;
		min-width: 0;
	}

	.l-name {
		font-family: var(--font-ui);
		font-size: 15px;
	}

	.l-opts {
		font-size: 13px;
		color: var(--text-muted);
	}

	.l-price {
		font-family: var(--font-ui);
		font-size: 15px;
	}

	.promo {
		margin-top: 24px;
		padding-top: 24px;
		border-top: 1px solid #e4e0db;
	}

	.promo-row {
		display: flex;
		gap: 8px;
	}

	.promo-row button {
		flex: none;
		padding: 0 18px;
		border-radius: 10px;
		background: var(--ink);
		color: var(--white);
		font-family: var(--font-ui);
		font-size: 15px;
	}

	.promo .error {
		margin-top: 8px;
	}

	.promo-applied {
		display: flex;
		justify-content: space-between;
		margin: 0;
		font-size: 15px;
	}

	.promo-applied button {
		font-size: 14px;
		color: var(--text-muted);
		text-decoration: underline;
	}

	.totals {
		margin: 20px 0 0;
		font-family: var(--font-ui);
		font-size: 15px;
	}

	.totals div {
		display: flex;
		justify-content: space-between;
		padding: 8px 0;
	}

	.totals dt {
		color: var(--text-muted);
	}

	.totals dd {
		margin: 0;
	}

	.disc dd {
		color: var(--accent);
	}

	.grand {
		margin-top: 8px;
		padding-top: 16px !important;
		border-top: 1px solid #e4e0db;
		font-size: 20px;
		font-weight: 600;
	}

	.grand dt {
		color: var(--text-dark) !important;
	}

	.cur {
		margin-right: 4px;
		font-size: 13px;
		font-weight: 400;
		color: var(--text-muted);
	}

	/* ---------- Footer ---------- */

	.co-footer {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 8px 24px;
		padding: 24px var(--section-x);
		border-top: 1px solid #ece9e5;
		background: var(--paper);
		font-family: var(--font-ui);
		font-size: 14px;
		color: var(--text-muted);
	}

	.co-footer a:hover {
		color: var(--text-dark);
	}

	@media (prefers-reduced-motion: reduce) {
		.spinner {
			animation-duration: 2s;
		}
	}

	/* ---------- Responsive ---------- */

	@media (max-width: 960px) {
		.layout {
			grid-template-columns: 1fr;
		}

		/* Summary first on small screens, like most checkouts. */
		.summary {
			order: -1;
			border-left: 0;
			border-bottom: 1px solid #ece9e5;
		}

		.steps {
			max-width: none;
		}
	}

	@media (max-width: 560px) {
		.back span,
		.secure span {
			display: none;
		}

		.grid {
			grid-template-columns: 1fr;
		}

		.span-2 {
			grid-column: auto;
		}
	}
</style>
