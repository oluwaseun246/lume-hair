import Stripe from 'stripe';
import { STRIPE_SECRET_KEY } from '$app/env/private';

/** Server-side Stripe client, or null when STRIPE_SECRET_KEY isn't set. */
export const stripe = STRIPE_SECRET_KEY ? new Stripe(STRIPE_SECRET_KEY) : null;
