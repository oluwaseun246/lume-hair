/**
 * POST /api/stripe-webhook: Stripe calls this when a payment's status changes.
 * This is the reliable place to fulfil orders (the shopper may close the tab before returning).
 */
import { error, text } from '@sveltejs/kit';
import { stripe } from '#lib/server/stripe.ts';
import { STRIPE_WEBHOOK_SECRET } from '$app/env/private';
import type Stripe from 'stripe';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
	if (!stripe || !STRIPE_WEBHOOK_SECRET) error(503, 'Webhook not configured.');

	const signature = request.headers.get('stripe-signature');
	if (!signature) error(400, 'Missing signature.');

	let event: Stripe.Event;
	try {
		// Must be the raw, unparsed body for the signature check.
		event = await stripe.webhooks.constructEventAsync(await request.text(), signature, STRIPE_WEBHOOK_SECRET);
	} catch {
		error(400, 'Invalid signature.');
	}

	switch (event.type) {
		case 'payment_intent.succeeded': {
			const intent = event.data.object;
			// TODO: save the order to a database, email the confirmation, notify the studio.
			console.info(`[stripe] paid ${intent.metadata.order_id}: $${(intent.amount / 100).toFixed(2)} — ${intent.metadata.items}`);
			break;
		}
		case 'payment_intent.payment_failed': {
			const intent = event.data.object;
			console.warn(`[stripe] payment failed for ${intent.metadata.order_id}: ${intent.last_payment_error?.message ?? 'unknown'}`);
			break;
		}
	}

	return text('ok');
};
