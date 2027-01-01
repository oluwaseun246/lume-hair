import { stripeMode } from '#lib/server/stripe.ts';
import type { LayoutServerLoad } from './$types';

/** Tells the checkout and confirmation pages whether Stripe is set up (and in test or live mode). */
export const load: LayoutServerLoad = () => ({ stripeMode });
