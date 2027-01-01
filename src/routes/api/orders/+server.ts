/**
 * GET /api/orders → the signed-in customer's paid orders, read from Stripe (the source of truth).
 * Requires `Authorization: Bearer <Supabase access token>`; orders are matched by the account's
 * confirmed email, so a customer sees every order placed with that email, on any device.
 */
import { json, error } from '@sveltejs/kit';
import { stripe } from '#lib/server/stripe.ts';
import { userFromRequest } from '#lib/server/auth.ts';
import { getProducts } from '#lib/server/store.ts';
import { toOrder } from '#lib/server/orders.ts';
import type { RequestHandler } from './$types';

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

	const { products } = await getProducts();
	const orders = sessions.data
		.filter((s) => s.payment_status === 'paid' || s.payment_status === 'no_payment_required')
		.map((s) => toOrder(s, products))
		.filter((o) => o !== null);

	return json({ orders }, { headers: { 'cache-control': 'private, no-store' } });
};
