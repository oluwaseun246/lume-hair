/**
 * POST /api/checkout → creates a Stripe Checkout Session (Stripe's hosted payment page) for the cart
 * and returns its URL. Prices are recomputed here from the catalogue (src/lib/pricing.ts); the
 * browser's numbers are ignored.
 */
import { json, error } from '@sveltejs/kit';
import { stripe } from '#lib/server/stripe.ts';
import { getProducts, getSettings } from '#lib/server/store.ts';
import { applySettings } from '#lib/site.ts';
import { site } from '#lib/site.ts';
import { unitPrice, shippingMethods, methodsFor, discountFor, type ShippingMethodId } from '#lib/pricing.ts';
import type Stripe from 'stripe';
import type { RequestHandler } from './$types';

type Body = {
	lines: { id: string; options: Record<string, string>; qty: number }[];
	shipping: ShippingMethodId;
	promo?: string | null;
	email: string;
	address: {
		firstName: string;
		lastName: string;
		address1: string;
		address2?: string;
		city: string;
		region?: string;
		postalCode: string;
		country: string;
		phone?: string;
	};
};

const countryCodes: Record<string, string> = {
	'United States': 'US',
	Canada: 'CA',
	'United Kingdom': 'GB',
	Nigeria: 'NG',
	Ghana: 'GH',
	'South Africa': 'ZA'
};

export const POST: RequestHandler = async ({ request, url }) => {
	if (!stripe) error(503, 'Payments are not configured.');

	let body: Body;
	try {
		body = await request.json();
	} catch {
		error(400, 'Invalid request.');
	}

	const { lines, shipping, promo, address } = body;
	// Lower-case so the order history (matched by email) finds it.
	const email = String(body.email ?? '').trim().toLowerCase();
	if (!Array.isArray(lines) || lines.length === 0) error(400, 'Your cart is empty.');
	if (lines.length > 40) error(400, 'Too many different items in one order. Please split it into two orders.');
	if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) error(400, 'Invalid email.');
	if (!address?.firstName || !address?.address1 || !address?.city || !address?.postalCode)
		error(400, 'Incomplete shipping address.');

	// Re-price every line from the live catalogue.
	// Shipping prices and discount codes come from the store settings: load the latest.
	const [{ products }, settings] = await Promise.all([getProducts(), getSettings()]);
	applySettings(settings);
	let subtotal = 0;
	const summary: string[] = [];
	/** Compact copy of each line for the order history (Stripe metadata: 50 keys, 500 chars each). */
	const lineMeta: Record<string, string> = {};
	const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
	for (const line of lines) {
		const qty = Number(line.qty);
		if (!Number.isInteger(qty) || qty < 1 || qty > 10) error(400, 'Invalid quantity.');
		const priced = unitPrice(products, String(line.id), line.options ?? {});
		if (!priced) error(400, 'An item in your cart is sold out or no longer available. Please remove it from your cart.');
		subtotal += priced.price * qty;
		const opts = Object.entries(line.options ?? {})
			.map(([k, v]) => `${k}: ${v}`)
			.join(' · ');
		summary.push(`${qty}× ${priced.item.name}${opts ? ` (${opts})` : ''}`);
		lineMeta[`line_${lineItems.length}`] = JSON.stringify({ id: priced.item.id, o: line.options ?? {}, q: qty, p: priced.price }).slice(0, 500);
		lineItems.push({
			quantity: qty,
			price_data: {
				currency: 'usd',
				unit_amount: Math.round(priced.price * 100),
				product_data: {
					// The chosen length is in the description, so drop the length in the catalogue name.
					name: line.options?.Length ? priced.item.name.replace(/\s*\d+"$/, '') : priced.item.name,
					...(opts ? { description: opts } : {})
				}
			}
		});
	}

	if (!methodsFor(address.country).includes(shipping)) error(400, 'That delivery method is not available.');
	const code = promo ? String(promo).toUpperCase() : null;
	const discount = discountFor(subtotal, code);
	const shippingCost = shippingMethods[shipping].price(subtotal);
	const total = subtotal - discount + shippingCost;

	const orderId = `LH-${Math.floor(10000 + Math.random() * 90000)}`;
	const country = countryCodes[address.country];

	const shippingDetails = {
		name: `${address.firstName} ${address.lastName}`.trim(),
		phone: address.phone || undefined,
		address: {
			line1: address.address1,
			line2: address.address2 || undefined,
			city: address.city,
			state: address.region || undefined,
			postal_code: address.postalCode,
			country
		}
	};
	// Metadata values are capped at 500 characters.
	const metadata = {
		order_id: orderId,
		items: summary.join(', ').slice(0, 500),
		shipping_method: shipping,
		promo: code && discount ? code : '',
		...lineMeta
	};

	// A one-off coupon carries the promo discount onto Stripe's page.
	const discounts = discount
		? [
				{
					coupon: (
						await stripe.coupons.create({
							amount_off: Math.round(discount * 100),
							currency: 'usd',
							duration: 'once',
							max_redemptions: 1,
							name: code ?? 'Discount'
						})
					).id
				}
			]
		: undefined;

	const session = await stripe.checkout.sessions.create({
		mode: 'payment',
		line_items: lineItems,
		customer_email: email,
		discounts,
		shipping_options: [
			{
				shipping_rate_data: {
					type: 'fixed_amount',
					display_name: shippingMethods[shipping].label,
					fixed_amount: { amount: Math.round(shippingCost * 100), currency: 'usd' }
				}
			}
		],
		payment_intent_data: {
			description: `${site.name} order ${orderId}`,
			receipt_email: email,
			shipping: shippingDetails,
			metadata
		},
		metadata,
		success_url: `${url.origin}/checkout/success?order=${orderId}&session_id={CHECKOUT_SESSION_ID}`,
		cancel_url: `${url.origin}/checkout?canceled=${orderId}`
	});

	return json({
		url: session.url,
		orderId,
		totals: { subtotal, discount, shippingCost, total }
	});
};
