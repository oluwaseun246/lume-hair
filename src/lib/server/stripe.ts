import Stripe from 'stripe';
import { STRIPE_SECRET_KEY } from '$app/env/private';

/** Server-side Stripe client, or null when STRIPE_SECRET_KEY isn't set (checkout then runs in test mode). */
export const stripe = STRIPE_SECRET_KEY ? new Stripe(STRIPE_SECRET_KEY) : null;

/** 'test' for sk_test_/rk_test_ keys (Stripe's test cards work), 'live' for real payments, null when not configured. */
export const stripeMode: 'test' | 'live' | null = STRIPE_SECRET_KEY
	? /^(sk|rk)_test_/.test(STRIPE_SECRET_KEY)
		? 'test'
		: 'live'
	: null;
