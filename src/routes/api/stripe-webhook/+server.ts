/**
 * POST /api/stripe-webhook (optional): Stripe calls this when a checkout is paid.
 * Not needed to take payments: paid orders already show in the Stripe Dashboard.
 * It's the place to add automation later (save orders to a database, email the studio…).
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
		case 'checkout.session.completed':
		case 'checkout.session.async_payment_succeeded': {
			const session = event.data.object;
			if (session.payment_status !== 'paid') break;
			// TODO: save the order to a database, notify the studio.
			console.info(
				`[stripe] paid ${session.metadata?.order_id}: $${((session.amount_total ?? 0) / 100).toFixed(2)} — ${session.metadata?.items}`
			);
			break;
		}
		case 'checkout.session.async_payment_failed': {
			const session = event.data.object;
			console.warn(`[stripe] payment failed for ${session.metadata?.order_id}`);
			break;
		}
	}

	return text('ok');
};
