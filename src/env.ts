import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_SUPABASE_URL: {
		public: true,
		static: true,
		description:
			'Supabase project URL (https://xxxx.supabase.co) from Project Settings → Data API. Enables real customer accounts. Leave empty for demo accounts saved in the browser.',
		schema: (value) => value?.trim() || undefined
	},
	PUBLIC_SUPABASE_PUBLISHABLE_KEY: {
		public: true,
		static: true,
		description:
			'Supabase publishable key (sb_publishable_…) or legacy anon key from Project Settings → API Keys. Safe to expose in the browser.',
		schema: (value) => value?.trim() || undefined
	},
	STRIPE_SECRET_KEY: {
		description: 'Stripe secret key (sk_test_… or sk_live_…) from Stripe Dashboard → Developers → API keys. The only key needed to take payments. Server only; never expose it. Leave empty to run checkout in test mode.',
		schema: (value) => value?.trim() || undefined
	},
	STRIPE_WEBHOOK_SECRET: {
		description:
			'Optional. Signing secret (whsec_…) of a Stripe webhook pointing at /api/stripe-webhook. Server only.',
		schema: (value) => value?.trim() || undefined
	}
});
