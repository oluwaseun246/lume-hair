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
 * - Homepage text and photos → `home` below (or /admin → Homepage) · About page → src/routes/about/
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
	},

	/**
	 * Homepage text and photos, edited in /admin → Homepage.
	 * An empty image ('') uses the built-in photo for that spot.
	 */
	home: {
		hero: {
			title: 'Luxury Hair, Perfection',
			text: 'Premium human hair wigs with natural movement, flawless texture, and effortless styling for every occasion.',
			buttonLabel: 'Explore Collection',
			image: ''
		},
		featured: {
			eyebrow: 'Featured Collection',
			title: 'Find Your Perfect Wig',
			description: 'Premium human hair wigs crafted for confidence, comfort, and everyday luxury. Discover styles that look natural',
			/** Product ids chosen in /admin → Homepage (up to 4). Empty: products ticked “featured”. */
			products: [] as string[]
		},
		banner1: {
			title: 'Experience Premium Wigs Like Never Before',
			description: 'Everything you need from luxury wigs, designed for comfort, confidence, natural beauty, and effortless styling.',
			buttonLabel: 'Shop Now',
			buttonLink: '/shop',
			image: ''
		},
		about: {
			eyebrow: 'About Us',
			title: 'Elevating Beauty One Strand at a Time',
			description:
				"For years, we've been dedicated to providing premium human hair wigs that blend luxury, comfort, and confidence. Every piece is carefully selected to deliver a natural look, exceptional quality, and timeless beauty.",
			stats: [
				{ value: 12, suffix: '+', label: 'Years of Excellence' },
				{ value: 10, suffix: 'K+', label: 'Happy Customers' },
				{ value: 100, suffix: '%', label: 'Premium Human Hair' },
				{ value: 50, suffix: 'K+', label: 'Luxury Wigs Sold' }
			]
		},
		textures: {
			eyebrow: 'Shop by Collection',
			title: 'Shop by Texture, Looks',
			description: 'Discover premium human hair wigs in a variety of textures, from sleek straight styles to voluminous curls, crafted.',
			tiles: [
				{ name: 'Straight Hair', image: '/samples/staright_img.webp', link: '/collections/straight' },
				{ name: 'Weave Hair', image: '/samples/weave_img.webp', link: '/shop?category=bundles' },
				{ name: 'Kinky Curly', image: '/samples/kink_img.webp', link: '/collections/kinky-curly' },
				{ name: 'Curly Hair', image: '/samples/curly_img.webp', link: '/collections/curly' }
			]
		},
		banner2: {
			title: 'Embrace Your Natural Beauty With Lumé',
			description: 'Experience premium textured wigs crafted for volume, comfort, and confidence that lasts every day.',
			buttonLabel: 'Shop Collection',
			buttonLink: '/collections',
			image: ''
		},
		hairCare: {
			eyebrow: 'Introduction',
			title: 'Hair Care Essentials',
			description: 'Everything you need to nourish, protect, and style your hair, with salon-quality care made for every texture.',
			/** Product ids chosen in /admin → Homepage (up to 4). Empty: the first 4 hair care products. */
			products: [] as string[]
		}
	}
};

export type SiteSettings = typeof defaults;

/** Live store details: the defaults above, with the admin's saved settings applied. */
export const site: SiteSettings = structuredClone(defaults);

type Obj = Record<string, unknown>;
const mergeInto = (target: Obj, base: Obj, src: Obj | undefined) => {
	for (const key of Object.keys(base)) {
		const b = base[key];
		const v = src?.[key];
		// Lists with no default (chosen products): take the saved list as it is.
		if (Array.isArray(b) && !b.length) target[key] = Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
		else if (b && typeof b === 'object') mergeInto(target[key] as Obj, b as Obj, v as Obj);
		else target[key] = v === undefined || v === null || v === '' ? b : v;
	}
};

/** Saved settings over the defaults, as a new object (missing or empty values keep the default). */
export function mergeSettings(saved: unknown): SiteSettings {
	const out = structuredClone(defaults);
	mergeInto(out as unknown as Obj, defaults as unknown as Obj, saved as Obj);
	return out;
}

/** Applies saved settings to the live `site` object. */
export function applySettings(saved: unknown) {
	mergeInto(site as unknown as Obj, defaults as unknown as Obj, saved as Obj);
}

export const siteDefaults: SiteSettings = defaults;

/** "Page — Store name" for <title> tags. */
export const pageTitle = (page: string) => `${page} — ${site.name}`;
