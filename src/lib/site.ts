/**
 * Store details, in one place. These are the defaults: the store owner can change them in
 * /admin → Settings (saved in Supabase and applied on every page load by the root layout).
 * Rebranding the site for a new business starts here.
 *
 * Also edit when rebranding:
 * - Product option prices → src/lib/pricing.ts (or per product in /admin)
 * - Products, journal, pages, shipping and discount codes → /admin (samples in src/lib/data/)
 * - Logo, favicon and photos → src/lib/assets/
 * - Colours and fonts → src/app.css (the variables at the top)
 * - Homepage text and photos → `home` below (or /admin → Homepage) · About page → src/routes/about/
 */
import { samplePosts, type JournalPost } from './data/journal.ts';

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
	},

	/** A strip at the top of every page. On for the demo; switch off in /admin → Settings when the store is real. */
	demo: {
		enabled: true,
		text: 'Demo store: nothing here is for sale. Try checkout with test card 4242 4242 4242 4242, any future date and any CVC.'
	},

	/** Shipping prices and discount codes. Checkout charges exactly these (edited in /admin → Settings). */
	shop: {
		/** Home country: gets Standard and Express; everywhere else gets International. */
		domesticCountry: 'United States',
		freeShippingOver: 150,
		standard: 12,
		express: 25,
		international: 30,
		promoCodes: [{ code: 'WELCOME10', percent: 10 }] as { code: string; percent: number }[]
	},

	/** Page text edited in /admin → Pages and /admin → Journal. */
	content: {
		about: {
			heroText: 'Luxury human hair, crafted with care for every texture, every occasion and every version of you.',
			valuesEyebrow: 'What We Stand For',
			valuesTitle: 'Beauty Without Compromise',
			values: [
				{ title: 'Ethically Sourced', text: 'Every bundle is traceable to a single donor and fairly paid for. No synthetic blends, ever.' },
				{ title: 'Crafted by Hand', text: 'Lace is hand-ventilated and every hairline pre-plucked by our stylists for a natural part.' },
				{ title: 'Made for Every Texture', text: 'From bone straight to 4B coils, we match real hair patterns, not trends.' },
				{ title: 'Care That Lasts', text: 'Pieces built to be worn, washed and restyled for a year or more with the right care.' }
			],
			processEyebrow: "How It's Made",
			processTitle: 'From Strand to Crown',
			processText: 'Every piece passes through the hands of our stylists before it reaches yours.',
			processImage: '',
			steps: [
				{ title: 'Sourcing', text: 'Raw hair is selected for cuticle alignment, strength and natural shine.' },
				{ title: 'Crafting', text: 'Hair is wefted or ventilated onto HD lace and shaped into its final texture.' },
				{ title: 'Quality check', text: 'Each unit is washed, styled and inspected strand by strand before it ships.' },
				{ title: 'To your door', text: 'Packed with care instructions and delivered discreetly, ready to wear.' }
			]
		},
		testimonials: {
			title: 'What Our Customers Are Saying',
			description: 'See why thousands of women trust us for premium wigs, natural beauty, and lasting confidence.',
			/** 3 written reviews. An empty photo uses the built-in one. */
			quotes: [
				{ quote: "I've never received so many compliments on my hair. It looks incredibly natural, soft, and feels just like my own.", name: 'Sarah M.', city: 'London', photo: '' },
				{ quote: "I've purchased three wigs from Lumé Hair, and each one has been flawless. The texture, lace, and quality are exceptional.", name: 'Danielle R.', city: 'New York', photo: '' },
				{ quote: 'The quality exceeded my expectations. The hair is silky, full, and holds its style beautifully all day.', name: 'Michelle T.', city: 'Houston', photo: '' }
			],
			/** 3 photo cards. */
			photos: [
				{ name: 'Naomi K.', city: 'Toronto', photo: '' },
				{ name: 'Jessica A.', city: 'Atlanta', photo: '' },
				{ name: 'Olivia B.', city: 'Chicago', photo: '' }
			]
		},
		/** Contact page FAQ. {returnDays}, {dispatchDays} and {shortName} are filled in automatically. */
		faq: [
			{ q: 'How long does delivery take?', a: 'Orders ship within {dispatchDays} business days. Standard delivery takes 3–5 business days, and you will receive a tracking link as soon as your order leaves our studio.' },
			{ q: 'Can I return a wig?', a: 'Yes. Unworn pieces with the lace uncut and the original packaging can be returned within {returnDays} days for a full refund.' },
			{ q: 'Which texture is right for me?', a: 'Our Collections page has a texture guide comparing volume, upkeep and heat styling. You can also message us a photo of your natural hair for a personal match.' },
			{ q: 'Can I dye or heat-style my wig?', a: 'All of our hair is 100% human hair and can be coloured and heat-styled. Always use a heat protectant and keep tools under 180°C / 350°F.' },
			{ q: 'How long will my wig last?', a: 'With proper care, most {shortName} pieces last 12 months or more. Each order includes a care guide for its texture.' }
		],
		journal: samplePosts as JournalPost[]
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
		// Lists (products, FAQ, articles…): a saved list replaces the default one as a whole.
		if (Array.isArray(b)) target[key] = Array.isArray(v) ? structuredClone(v) : structuredClone(b);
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

/** Fills {returnDays}, {dispatchDays}, {shortName} and {name} in editable text. */
export const fillIn = (text: string) =>
	text
		.replaceAll('{returnDays}', String(site.policies.returnDays))
		.replaceAll('{dispatchDays}', site.policies.dispatchDays)
		.replaceAll('{shortName}', site.shortName)
		.replaceAll('{name}', site.name);

/** "Page — Store name" for <title> tags. */
export const pageTitle = (page: string) => `${page} — ${site.name}`;
