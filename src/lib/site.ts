/**
 * Store details, in one place. These are the defaults: the store owner can change them in
 * /admin → Settings (saved in Supabase and applied on every page load by the root layout).
 * Rebranding the site for a new business starts here.
 *
 * Also edit when rebranding:
 * - Prices, shipping rates, free-shipping threshold, discount codes → src/lib/pricing.ts
 * - Products → src/lib/data/catalog.ts · Journal articles → src/lib/data/journal.ts
 * - Logo, favicon and photos → src/lib/assets/
 * - Colours and fonts → src/app.css (the variables at the top)
 * - Marketing copy → the homepage sections in src/lib/components/ and src/routes/about/
 */
const defaults = {
	/** Full store name: page titles, footer, emails, Stripe order descriptions. */
	name: 'Lumé Hair',
	/** Short name used in casual copy ("New to Lumé?"). */
	shortName: 'Lumé',
	tagline: 'Crafted for Confidence',
	/** One sentence for search engines and link previews. */
	description: 'Premium human hair wigs, bundles and hair care, crafted for natural beauty, comfort and confidence.',
	/** Live address of the site, without a trailing slash. */
	url: 'https://lume-hair-beauty.netlify.app',

	contact: {
		email: 'hello@lumehair.com',
		emailNote: 'We reply within 24 hours',
		/** As shown on the page, and as dialled (digits with country code). */
		phone: '+1 (555) 014-2290',
		phoneDial: '+15550142290',
		phoneNote: 'Mon–Fri, 9am – 6pm'
	},

	/** Leave a url empty ('') to hide that network everywhere. */
	social: {
		instagram: { handle: '@lumehair', url: 'https://instagram.com' },
		facebook: { handle: 'Lumé Hair', url: 'https://facebook.com' },
		tiktok: { handle: '@lumehair', url: 'https://tiktok.com' },
		x: { handle: '@lumehair', url: 'https://x.com' }
	},

	policies: {
		/** Days after delivery that unworn items can be returned. */
		returnDays: 30,
		/** Business days to dispatch an order. */
		dispatchDays: '1–2'
	}
};

export type SiteSettings = typeof defaults;

/** Live store details: the defaults above, with the admin's saved settings applied. */
export const site: SiteSettings = structuredClone(defaults);

/** Applies saved settings over the defaults (missing or empty values keep the default). */
export function applySettings(saved: Partial<SiteSettings> | null | undefined) {
	const merge = (target: Record<string, unknown>, base: Record<string, unknown>, src: Record<string, unknown> | undefined) => {
		for (const key of Object.keys(base)) {
			const b = base[key];
			const v = src?.[key];
			if (b && typeof b === 'object') merge(target[key] as Record<string, unknown>, b as Record<string, unknown>, v as Record<string, unknown>);
			else target[key] = v === undefined || v === null || v === '' ? b : v;
		}
	};
	merge(site as unknown as Record<string, unknown>, defaults as unknown as Record<string, unknown>, saved as Record<string, unknown>);
}

export const siteDefaults: SiteSettings = defaults;

/** "Page — Store name" for <title> tags. */
export const pageTitle = (page: string) => `${page} — ${site.name}`;
