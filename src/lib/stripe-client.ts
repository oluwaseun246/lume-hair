/** Browser-side Stripe.js, loaded on demand. */
import { loadStripe, type Stripe, type Appearance } from '@stripe/stripe-js';
import { PUBLIC_STRIPE_PUBLISHABLE_KEY } from '$app/env/public';

export const stripeEnabled = Boolean(PUBLIC_STRIPE_PUBLISHABLE_KEY);
/** Test keys: show the test-card hint. */
export const stripeTestKeys = PUBLIC_STRIPE_PUBLISHABLE_KEY?.startsWith('pk_test_') ?? false;

let promise: Promise<Stripe | null> | null = null;
export const getStripe = () => (promise ??= stripeEnabled ? loadStripe(PUBLIC_STRIPE_PUBLISHABLE_KEY!) : Promise.resolve(null));

/** Payment Element styled like the site's form fields. */
export const appearance: Appearance = {
	theme: 'stripe',
	variables: {
		colorPrimary: '#111013',
		colorText: '#0d0d0f',
		colorTextSecondary: '#5f5f66',
		colorDanger: '#c4432a',
		fontFamily: 'Inter, system-ui, sans-serif',
		fontSizeBase: '16px',
		borderRadius: '10px',
		spacingUnit: '4px'
	},
	rules: {
		'.Input': { border: '1px solid #dcd8d3', boxShadow: 'none', padding: '13px 16px' },
		'.Input:focus': { border: '1px solid #111013', boxShadow: '0 0 0 3px rgba(17, 16, 19, 0.08)' },
		'.Label': { fontWeight: '500', fontSize: '14px' },
		'.Tab': { border: '1px solid #dcd8d3', boxShadow: 'none' },
		'.Tab--selected': { borderColor: '#111013', boxShadow: '0 0 0 1px #111013' }
	}
};

export const fonts = [{ cssSrc: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap' }];
