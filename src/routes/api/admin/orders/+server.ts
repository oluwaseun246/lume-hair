/**
 * GET /api/admin/orders → all paid orders (newest first, up to 100), for the store admin.
 * Requires `Authorization: Bearer <Supabase access token>` of an admin.
 */
import { json, error } from '@sveltejs/kit';
import { stripe, stripeMode } from '#lib/server/stripe.ts';
import { isAdminRequest } from '#lib/server/auth.ts';
import { getProducts } from '#lib/server/store.ts';
import { toOrder } from '#lib/server/orders.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ request }) => {
	if (!(await isAdminRequest(request))) error(403, 'Admins only.');
	if (!stripe) return json({ orders: [], stripeMode: null });

	const [{ products }, sessions] = await Promise.all([
		getProducts(),
		stripe.checkout.sessions.list({ status: 'complete', limit: 100, expand: ['data.payment_intent'] })
	]);

	const orders = sessions.data
		.filter((s) => s.payment_status === 'paid' || s.payment_status === 'no_payment_required')
		.map((s) => toOrder(s, products))
		.filter((o) => o !== null);

	return json({ orders, stripeMode }, { headers: { 'cache-control': 'private, no-store' } });
};
