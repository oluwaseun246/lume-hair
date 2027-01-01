/**
 * Catalogue types, categories, textures, collections and search.
 *
 * Products live in the Supabase `products` table and are edited in /admin. `sampleCatalog`
 * below is the demo set: the shop shows it until the database is set up, and /admin can
 * import it as a starting point. Sample photos are served from /static/samples.
 */

export const categories = [
	{ id: 'wigs', label: 'Wigs' },
	{ id: 'bundles', label: 'Bundles' },
	{ id: 'closures', label: 'Closures & Frontals' },
	{ id: 'hair-care', label: 'Hair Care' }
] as const;

export const textures = [
	{ id: 'straight', label: 'Straight' },
	{ id: 'body-wave', label: 'Body Wave' },
	{ id: 'water-wave', label: 'Water Wave' },
	{ id: 'curly', label: 'Curly' },
	{ id: 'kinky-curly', label: 'Kinky Curly' }
] as const;

/** Kinds of hair care product (only for the Hair Care category). Add or rename freely. */
export const careTypes = [
	{ id: 'shampoo-conditioner', label: 'Shampoo & Conditioner' },
	{ id: 'oils-serums', label: 'Oils & Serums' },
	{ id: 'styling', label: 'Styling' },
	{ id: 'edge-care', label: 'Edge Care' },
	{ id: 'treatments', label: 'Treatments & Masks' },
	{ id: 'heat-protection', label: 'Heat Protection' },
	{ id: 'tools', label: 'Tools & Accessories' }
] as const;

export const priceRanges = [
	{ id: 'under-100', label: 'Under $100', min: 0, max: 100 },
	{ id: '100-200', label: '$100 – $200', min: 100, max: 200 },
	{ id: 'over-200', label: '$200 & above', min: 200, max: Infinity }
] as const;

export const sortOptions = [
	{ id: 'featured', label: 'Featured' },
	{ id: 'price-asc', label: 'Price: Low to High' },
	{ id: 'price-desc', label: 'Price: High to Low' },
	{ id: 'name', label: 'Name: A – Z' }
] as const;

export type CategoryId = (typeof categories)[number]['id'];
export type TextureId = (typeof textures)[number]['id'];
export type CareTypeId = (typeof careTypes)[number]['id'];
export type PriceRangeId = (typeof priceRanges)[number]['id'];
export type SortId = (typeof sortOptions)[number]['id'];

export const badges = ['New', 'Bestseller', 'Sale'] as const;
export type Badge = (typeof badges)[number];

export type CatalogItem = {
	/** URL slug: /shop/<id>. */
	id: string;
	name: string;
	price: number;
	/** Original price, shown struck through when the item is on sale. */
	compareAt?: number;
	/** Main photo (the first of `images`). */
	image: string;
	/** All photos, main first. */
	images: string[];
	category: CategoryId;
	/** Hair care products have no texture. */
	texture?: TextureId;
	/** Hair care products only: what kind of product it is. */
	careType?: CareTypeId;
	badge?: Badge;
	description: string;
	inStock: boolean;
	/** Shown in the homepage "Featured Collection". */
	featured: boolean;
	/** Choices shoppers pick (Length, Density…) with extra prices. Unset: the category's standard options (src/lib/pricing.ts). */
	options?: { name: string; choices: { label: string; extra: number }[] }[];
	/** The product page "Details" table. Unset: the category's standard details (below). */
	specs?: [string, string][];
};

/** Standard "Details" rows per category, used until a product has its own (set in /admin). */
export const defaultSpecs: Record<CategoryId, [string, string][]> = {
	wigs: [['Hair', '100% virgin human hair'], ['Lace', 'HD 13x4 lace front'], ['Cap', 'Medium, adjustable straps'], ['Colour', 'Natural, can be dyed']],
	bundles: [['Hair', '100% virgin human hair'], ['Weft', 'Double machine weft'], ['Weight', '100g per bundle'], ['Colour', 'Natural, can be dyed']],
	closures: [['Hair', '100% virgin human hair'], ['Lace', 'HD Swiss lace'], ['Parting', 'Free part'], ['Knots', 'Pre-bleached']],
	'hair-care': [['Suitable for', 'Wigs, bundles and natural hair'], ['Free from', 'Sulfates, parabens'], ['Size', '100 ml'], ['Made in', 'USA']]
};

/** Product page intro when a product has no description of its own. */
export const categoryIntros: Record<CategoryId, string> = {
	wigs: 'A ready-to-wear human hair wig with a pre-plucked HD lace hairline that melts into every skin tone. Adjustable straps and a breathable cap keep it secure and comfortable all day.',
	bundles: 'Soft, double-wefted bundles cut from a single donor for consistent texture and minimal shedding. Sew in, quick weave or build your own unit.',
	closures: 'A pre-plucked HD lace piece with bleached knots for a natural parting space. Pair it with matching bundles for a seamless install.',
	'hair-care': 'Salon-quality care formulated for human hair wigs and natural hair alike. Gentle, sulfate-free and safe for coloured hair.'
};

/** Fills in the fields the demo data doesn't spell out. */
const sample = (
	p: Omit<CatalogItem, 'images' | 'description' | 'inStock' | 'featured'>,
	description: string,
	featured = false
): CatalogItem => ({ ...p, images: [p.image], description, inStock: true, featured });

export const sampleCatalog: CatalogItem[] = [
	sample({ id: 'brazilian-body-wave', name: 'Brazilian Body Wave 24"', price: 189, image: '/samples/brazilian_img.webp', category: 'wigs', texture: 'body-wave', badge: 'Bestseller' }, 'Soft, bouncy body waves on a pre-plucked HD lace front. 100% virgin human hair that holds its pattern wash after wash.', true),
	sample({ id: 'water-wave-hd-lace', name: 'Water Wave HD Lace', price: 145, compareAt: 179, image: '/samples/wave_mg.webp', category: 'wigs', texture: 'water-wave', badge: 'Sale' }, 'Defined water-wave curls with an invisible HD lace hairline. Full, lightweight and easy to restyle.', true),
	sample({ id: 'glueless-body-wave', name: 'Glueless Body Wave Wig', price: 338, image: '/samples/glueless_mg.webp', category: 'wigs', texture: 'body-wave', badge: 'New' }, 'Wear-and-go glueless cap with an adjustable band, so you can put it on in minutes without adhesive.', true),
	sample({ id: 'ginger-straight-lace', name: 'Ginger Straight Lace Wig', price: 272, image: '/samples/lace_mg.webp', category: 'wigs', texture: 'straight' }, 'Bone-straight hair in a rich ginger tone, on a transparent lace front that melts into every skin tone.', true),
	sample({ id: 'silk-straight-bundles', name: 'Silk Straight Bundles (3 pcs)', price: 124, image: '/samples/staright_img.webp', category: 'bundles', texture: 'straight' }, 'Three silky straight bundles from a single donor, double-wefted to minimise shedding.'),
	sample({ id: 'deep-wave-bundles', name: 'Deep Wave Bundles (3 pcs)', price: 136, image: '/samples/weave_img.webp', category: 'bundles', texture: 'water-wave', badge: 'New' }, 'Three deep-wave bundles with a tight, long-lasting curl pattern and natural shine.'),
	sample({ id: 'kinky-curly-frontal', name: 'Kinky Curly 13x4 Frontal', price: 98, image: '/samples/kink_img.webp', category: 'closures', texture: 'kinky-curly' }, 'A 13x4 ear-to-ear frontal with kinky-curly texture that blends with natural 4B–4C hair.'),
	sample({ id: 'curly-closure', name: 'Curly 5x5 HD Closure', price: 86, image: '/samples/curly_img.webp', category: 'closures', texture: 'curly' }, 'A 5x5 HD lace closure with springy curls, pre-plucked for a natural parting.'),
	sample({ id: 'argan-oil-elixir', name: 'Lumé Hair Argan Oil Elixir', price: 28, image: '/samples/argan_oil_img.webp', category: 'hair-care', careType: 'oils-serums', badge: 'Bestseller' }, 'A lightweight argan oil serum that tames frizz and adds shine without weighing hair down.'),
	sample({ id: 'moisturizing-shampoo', name: 'Lumé Hair Moisturizing Shampoo', price: 22, image: '/samples/shampoo_img.webp', category: 'hair-care', careType: 'shampoo-conditioner' }, 'A sulfate-free shampoo that cleans gently and keeps wigs and bundles soft.'),
	sample({ id: 'heat-guard-spray', name: 'Lumé Hair Heat Guard Spray', price: 18, image: '/samples/heat_guard_img.webp', category: 'hair-care', careType: 'heat-protection' }, 'Protects hair up to 230°C (450°F) before flat-ironing, curling or blow-drying.'),
	sample({ id: 'grow-edge-stimulator', name: 'Lumé Hair Grow Edge Stimulator', price: 32, image: '/samples/edge_img.webp', category: 'hair-care', careType: 'edge-care' }, 'A nourishing edge treatment with biotin and castor oil for fuller-looking edges.'),
];

// ---------- Collections (one per texture) ----------

export type Collection = {
	id: TextureId;
	name: string;
	tagline: string;
	description: string;
	image: string;
	/** Short "why you'll love it" points for the collection page. */
	highlights: { title: string; text: string }[];
	care: string[];
};

export const collections: Collection[] = [
	{
		id: 'body-wave',
		name: 'Body Wave',
		tagline: 'Soft, effortless movement',
		description: 'Loose, glossy S-waves that fall naturally and hold their bounce. Our most versatile texture, from everyday polish to evening glam.',
		image: '/samples/brazilian_img.webp',
		highlights: [
			{ title: 'Natural bounce', text: 'Waves spring back after washing, with no reset needed.' },
			{ title: 'Low maintenance', text: 'Air-dries smoothly and styles straight with a single pass.' },
			{ title: 'Full density', text: '180% density for volume from root to tip.' }
		],
		care: ['Detangle from ends to roots with a wide-tooth comb.', 'Scrunch in a light leave-in while damp.', 'Store loosely braided to keep the wave pattern.']
	},
	{
		id: 'straight',
		name: 'Straight',
		tagline: 'Sleek, glass-like shine',
		description: 'Bone-straight, silky hair with a mirror finish. Clean lines and a natural fall that frames every face.',
		image: '/samples/staright_img.webp',
		highlights: [
			{ title: 'Mirror shine', text: 'Cuticle-aligned strands reflect light evenly.' },
			{ title: 'Tangle resistant', text: 'Smooth hair that brushes through in seconds.' },
			{ title: 'Heat friendly', text: 'Curl it, wave it, then flat-iron it back.' }
		],
		care: ['Use a heat protectant before any hot tools.', 'Wrap at night with a silk scarf.', 'Wash every 10–14 wears with a sulfate-free shampoo.']
	},
	{
		id: 'water-wave',
		name: 'Water Wave',
		tagline: 'Defined, beachy ripples',
		description: 'Tighter, wet-look waves with lots of texture. Volume and definition that looks fresh off the beach.',
		image: '/samples/wave_mg.webp',
		highlights: [
			{ title: 'Defined pattern', text: 'Consistent ripples from root to ends.' },
			{ title: 'Big volume', text: 'Naturally full without teasing or backcombing.' },
			{ title: 'Wet-and-go', text: 'Refresh with water and a curl cream.' }
		],
		care: ['Keep hair hydrated with a water-based spray.', 'Finger-detangle instead of brushing when dry.', 'Avoid heavy oils that weigh the waves down.']
	},
	{
		id: 'curly',
		name: 'Curly',
		tagline: 'Bold, bouncy ringlets',
		description: 'Springy, defined curls with natural shrinkage and movement. Big, joyful volume that turns heads.',
		image: '/samples/curly_img.webp',
		highlights: [
			{ title: 'Defined ringlets', text: 'Even curl pattern that clumps beautifully.' },
			{ title: 'Real movement', text: 'Curls bounce and swing as you move.' },
			{ title: 'Blends naturally', text: 'Matches textured hair for a seamless leave-out.' }
		],
		care: ['Co-wash between shampoos to keep moisture in.', 'Apply styling cream in sections and scrunch.', 'Diffuse on low heat or air-dry.']
	},
	{
		id: 'kinky-curly',
		name: 'Kinky Curly',
		tagline: 'Rich, natural volume',
		description: 'Tight, coily texture that mirrors natural 4A–4B hair. Full, voluminous and beautifully authentic.',
		image: '/samples/kink_img.webp',
		highlights: [
			{ title: 'True-to-life texture', text: 'Blends with natural hair for an undetectable look.' },
			{ title: 'Protective styling', text: 'Gives your own hair a break without losing your look.' },
			{ title: 'Holds any shape', text: 'Wear it out, puffed, or in a twist-out.' }
		],
		care: ['Deep condition every wash.', 'Seal moisture with a light oil after styling.', 'Pineapple at night to protect the curls.']
	}
];

// ---------- Search ----------

/** Words a shopper might type, mapped onto catalogue terms. */
const synonyms: Record<string, string> = {
	wavy: 'wave',
	coily: 'kinky',
	coils: 'kinky',
	afro: 'kinky',
	frontal: 'frontal',
	lacefront: 'lace',
	oil: 'oil',
	care: 'hair-care'
};

function haystack(p: CatalogItem) {
	const cat = categories.find((c) => c.id === p.category)?.label ?? '';
	const tex = textures.find((t) => t.id === p.texture)?.label ?? '';
	return `${p.name} ${cat} ${tex} ${p.category} ${p.texture ?? ''}`.toLowerCase();
}

/** Every word of the query must appear somewhere in the product's name, category or texture. */
export function searchCatalog(query: string, items: CatalogItem[]): CatalogItem[] {
	const words = query
		.toLowerCase()
		.split(/\s+/)
		.filter(Boolean)
		.map((w) => synonyms[w] ?? w.replace(/s$/, ''));
	if (!words.length) return items;
	return items.filter((p) => {
		const text = haystack(p);
		return words.every((w) => text.includes(w));
	});
}

export function searchCollections(query: string): Collection[] {
	const q = query.trim().toLowerCase();
	if (!q) return [];
	return collections.filter((c) => `${c.name} ${c.tagline}`.toLowerCase().includes(q) || q.includes(c.name.toLowerCase()));
}
