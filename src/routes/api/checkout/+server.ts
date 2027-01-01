/**
 * POST /api/checkout → creates a Stripe PaymentIntent for the cart.
 * Prices are recomputed here from the catalogue (src/lib/pricing.ts); the browser's numbers are ignored.
 */
import { json, error } from '@sveltejs/kit';
import { stripe } from '#lib/server/stripe.ts';
import { unitPrice, shippingMethods, methodsFor, discountFor, type ShippingMethodId } from '#lib/pricing.ts';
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

export const POST: RequestHandler = async ({ request }) => {
	if (!stripe) error(503, 'Payments are not configured.');

	let body: Body;
	try {
		body = await request.json();
	} catch {
		error(400, 'Invalid request.');
	}

	const { lines, shipping, promo, email, address } = body;
	if (!Array.isArray(lines) || lines.length === 0 || lines.length > 50) error(400, 'Your cart is empty.');
	if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) error(400, 'Invalid email.');
	if (!address?.firstName || !address?.address1 || !address?.city || !address?.postalCode)
		error(400, 'Incomplete shipping address.');

	// Re-price every line from the catalogue.
	let subtotal = 0;
	const summary: string[] = [];
	for (const line of lines) {
		const qty = Number(line.qty);
		if (!Number.isInteger(qty) || qty < 1 || qty > 10) error(400, 'Invalid quantity.');
		const priced = unitPrice(String(line.id), line.options ?? {});
		if (!priced) error(400, 'An item in your cart is no longer available. Please refresh your cart.');
		subtotal += priced.price * qty;
		const opts = Object.values(line.options ?? {}).join(' ');
		summary.push(`${qty}× ${priced.item.name}${opts ? ` (${opts})` : ''}`);
	}

	if (!methodsFor(address.country).includes(shipping)) error(400, 'That delivery method is not available.');
	const code = promo ? String(promo).toUpperCase() : null;
	const discount = discountFor(subtotal, code);
	const shippingCost = shippingMethods[shipping].price(subtotal);
	const total = subtotal - discount + shippingCost;

	const orderId = `LH-${Math.floor(10000 + Math.random() * 90000)}`;
	const country = countryCodes[address.country];

	const intent = await stripe.paymentIntents.create({
		amount: Math.round(total * 100),
		currency: 'usd',
		automatic_payment_methods: { enabled: true },
		receipt_email: email,
		description: `Lumé Hair order ${orderId}`,
		shipping: {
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
		},
		// Metadata values are capped at 500 characters.
		metadata: {
			order_id: orderId,
			items: summary.join(', ').slice(0, 500),
			shipping_method: shipping,
			promo: code && discount ? code : ''
		}
	});

	return json({
		clientSecret: intent.client_secret,
		orderId,
		totals: { subtotal, discount, shippingCost, total }
	});
};
