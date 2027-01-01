/**
 * Store admin orders API. Requires `Authorization: Bearer <Supabase access token>` of an admin.
 *
 * GET   /api/admin/orders?days=365 → paid orders from the last N days (newest first, up to 1000)
 * PATCH /api/admin/orders { paymentIntentId, status, tracking } → marks an order Shipped / Delivered
 *       (saved on the Stripe payment, so customers see it in their account too)
 */
import { json, error } from '@sveltejs/kit';
import { stripe, stripeMode } from '#lib/server/stripe.ts';
import { isAdminRequest } from '#lib/server/auth.ts';
import { getProducts } from '#lib/server/store.ts';
import { toOrder, fulfillmentStatuses, type FulfillmentStatus } from '#lib/server/orders.ts';
import type { RequestHandler } from './$types';

const noStore = { 'cache-control': 'private, no-store' };

export const GET: RequestHandler = async ({ request, url }) => {
	if (!(await isAdminRequest(request))) error(403, 'Admins only.');
	if (!stripe) return json({ orders: [], stripeMode: null }, { headers: noStore });

	const days = Math.min(Math.max(Number(url.searchParams.get('days')) || 365, 1), 3650);
	const since = Math.floor(Date.now() / 1000) - days * 86400;

	const [{ products }, sessions] = await Promise.all([
		getProducts(),
		stripe.checkout.sessions
			.list({ status: 'complete', created: { gte: since }, limit: 100, expand: ['data.payment_intent'] })
			.autoPagingToArray({ limit: 1000 })
	]);

	const orders = sessions
		.filter((s) => s.payment_status === 'paid' || s.payment_status === 'no_payment_required')
		.map((s) => toOrder(s, products))
		.filter((o) => o !== null);

	return json({ orders, stripeMode }, { headers: noStore });
};

export const PATCH: RequestHandler = async ({ request }) => {
	if (!(await isAdminRequest(request))) error(403, 'Admins only.');
	if (!stripe) error(503, 'Stripe isn’t connected.');

	const body = await request.json().catch(() => ({}));
	const id = String(body.paymentIntentId ?? '');
	const status = body.status as FulfillmentStatus;
	const tracking = String(body.tracking ?? '').trim().slice(0, 300);
	if (!/^pi_[A-Za-z0-9]+$/.test(id)) error(400, 'Unknown order.');
	if (!fulfillmentStatuses.includes(status)) error(400, 'Unknown status.');

	await stripe.paymentIntents.update(id, { metadata: { fulfillment: status, tracking } });
	return json({ ok: true, status, tracking: tracking || undefined }, { headers: noStore });
};
