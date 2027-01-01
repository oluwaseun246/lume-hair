/**
 * GET /api/checkout/session?id=cs_… → whether a Stripe Checkout Session has been paid.
 * Used by the confirmation page after Stripe sends the shopper back.
 */
import { json, error } from '@sveltejs/kit';
import { stripe } from '#lib/server/stripe.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ url }) => {
	if (!stripe) error(503, 'Payments are not configured.');
	const id = url.searchParams.get('id') ?? '';
	if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(id)) error(400, 'Invalid session.');

	let session;
	try {
		session = await stripe.checkout.sessions.retrieve(id);
	} catch {
		error(404, 'Session not found.');
	}

	return json({
		orderId: session.metadata?.order_id ?? null,
		// open = not paid yet, complete = finished, expired = abandoned
		status: session.status,
		paid: session.payment_status === 'paid' || session.payment_status === 'no_payment_required',
		paymentIntent: typeof session.payment_intent === 'string' ? session.payment_intent : (session.payment_intent?.id ?? null)
	});
};
