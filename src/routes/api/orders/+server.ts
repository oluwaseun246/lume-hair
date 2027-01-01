/**
 * GET /api/orders → the signed-in customer's paid orders, read from Stripe (the source of truth).
 * Requires `Authorization: Bearer <Supabase access token>`; orders are matched by the account's
 * confirmed email, so a customer sees every order placed with that email, on any device.
 */
import { json, error } from '@sveltejs/kit';
import type Stripe from 'stripe';
import { stripe } from '#lib/server/stripe.ts';
import { userFromRequest } from '#lib/server/auth.ts';
import { catalog } from '#lib/data/catalog.ts';
import { shippingMethods, type ShippingMethodId } from '#lib/pricing.ts';
import type { Order } from '#lib/orders.svelte.ts';
import type { RequestHandler } from './$types';

const countryNames: Record<string, string> = {
	US: 'United States',
	CA: 'Canada',
	GB: 'United Kingdom',
	NG: 'Nigeria',
	GH: 'Ghana',
	ZA: 'South Africa'
};

type LineMeta = { id: string; o: Record<string, string>; q: number; p: number };

function toOrder(session: Stripe.Checkout.Session): Order | null {
	const meta = session.metadata ?? {};
	if (!meta.order_id) return null;
	const intent = typeof session.payment_intent === 'object' ? session.payment_intent : null;
	const ship = intent?.shipping;
	const [firstName = '', ...rest] = (ship?.name ?? '').split(' ');

	const lines = Object.keys(meta)
		.filter((k) => k.startsWith('line_'))
		.sort((a, b) => Number(a.slice(5)) - Number(b.slice(5)))
		.flatMap((k) => {
			try {
				const l: LineMeta = JSON.parse(meta[k]);
				const item = catalog.find((c) => c.id === l.id);
				const key = [l.id, ...Object.entries(l.o).map(([n, v]) => `${n}=${v}`)].join('|');
				return [{ key, id: l.id, name: item?.name ?? l.id, image: item?.image ?? '', price: l.p, options: l.o, qty: l.q }];
			} catch {
				return [];
			}
		});

	const cents = (n: number | null | undefined) => (n ?? 0) / 100;
	const shippingId = (meta.shipping_method in shippingMethods ? meta.shipping_method : 'standard') as ShippingMethodId;

	return {
		id: meta.order_id,
		placedAt: new Date(session.created * 1000).toISOString(),
		email: session.customer_details?.email ?? session.customer_email ?? '',
		address: {
			firstName,
			lastName: rest.join(' '),
			address1: ship?.address?.line1 ?? '',
			address2: ship?.address?.line2 ?? '',
			city: ship?.address?.city ?? '',
			region: ship?.address?.state ?? '',
			postalCode: ship?.address?.postal_code ?? '',
			country: countryNames[ship?.address?.country ?? ''] ?? ship?.address?.country ?? '',
			phone: ship?.phone ?? ''
		},
		shipping: shippingId,
		payment: 'stripe',
		paymentIntentId: intent?.id,
		lines,
		subtotal: cents(session.amount_subtotal),
		discount: cents(session.total_details?.amount_discount),
		promo: meta.promo || undefined,
		shippingCost: cents(session.total_details?.amount_shipping),
		total: cents(session.amount_total),
		status: 'Processing'
	};
}

export const GET: RequestHandler = async ({ request }) => {
	const user = await userFromRequest(request);
	if (!user) error(401, 'Please sign in.');
	// Only a confirmed email proves the customer owns it (Google accounts are always confirmed).
	if (!user.email || !user.email_confirmed_at) return json({ orders: [] });
	if (!stripe) return json({ orders: [] });

	const sessions = await stripe.checkout.sessions.list({
		customer_details: { email: user.email },
		status: 'complete',
		limit: 50,
		expand: ['data.payment_intent']
	});

	const orders = sessions.data
		.filter((s) => s.payment_status === 'paid' || s.payment_status === 'no_payment_required')
		.map(toOrder)
		.filter((o) => o !== null);

	return json({ orders }, { headers: { 'cache-control': 'private, no-store' } });
};
