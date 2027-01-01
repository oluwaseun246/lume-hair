/**
 * Shop catalogue. Placeholder data until a real product source (CMS / Shopify) is wired up.
 * Images reuse the home-page assets.
 */
import brazilianImg from '#lib/assets/brazilian_img.webp';
import waterWaveImg from '#lib/assets/wave_mg.webp';
import gluelessImg from '#lib/assets/glueless_mg.webp';
import gingerImg from '#lib/assets/lace_mg.webp';
import straightImg from '#lib/assets/staright_img.webp';
import weaveImg from '#lib/assets/weave_img.webp';
import kinkyImg from '#lib/assets/kink_img.webp';
import curlyImg from '#lib/assets/curly_img.webp';
import arganOilImg from '#lib/assets/argan_oil_img.webp';
import shampooImg from '#lib/assets/shampoo_img.webp';
import heatGuardImg from '#lib/assets/heat_guard_img.webp';
import edgeImg from '#lib/assets/edge_img.webp';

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
export type PriceRangeId = (typeof priceRanges)[number]['id'];
export type SortId = (typeof sortOptions)[number]['id'];

export type CatalogItem = {
	id: string;
	name: string;
	price: number;
	/** Original price, shown struck through when the item is on sale. */
	compareAt?: number;
	image: string;
	category: CategoryId;
	/** Hair care products have no texture. */
	texture?: TextureId;
	badge?: 'New' | 'Bestseller' | 'Sale';
};

export const catalog: CatalogItem[] = [
	{ id: 'brazilian-body-wave', name: 'Brazilian Body Wave 24"', price: 189, image: brazilianImg, category: 'wigs', texture: 'body-wave', badge: 'Bestseller' },
	{ id: 'water-wave-hd-lace', name: 'Water Wave HD Lace', price: 145, compareAt: 179, image: waterWaveImg, category: 'wigs', texture: 'water-wave', badge: 'Sale' },
	{ id: 'glueless-body-wave', name: 'Glueless Body Wave Wig', price: 338, image: gluelessImg, category: 'wigs', texture: 'body-wave', badge: 'New' },
	{ id: 'ginger-straight-lace', name: 'Ginger Straight Lace Wig', price: 272, image: gingerImg, category: 'wigs', texture: 'straight' },
	{ id: 'silk-straight-bundles', name: 'Silk Straight Bundles (3 pcs)', price: 124, image: straightImg, category: 'bundles', texture: 'straight' },
	{ id: 'deep-wave-bundles', name: 'Deep Wave Bundles (3 pcs)', price: 136, image: weaveImg, category: 'bundles', texture: 'water-wave', badge: 'New' },
	{ id: 'kinky-curly-frontal', name: 'Kinky Curly 13x4 Frontal', price: 98, image: kinkyImg, category: 'closures', texture: 'kinky-curly' },
	{ id: 'curly-closure', name: 'Curly 5x5 HD Closure', price: 86, image: curlyImg, category: 'closures', texture: 'curly' },
	{ id: 'argan-oil-elixir', name: 'Lumé Hair Argan Oil Elixir', price: 28, image: arganOilImg, category: 'hair-care', badge: 'Bestseller' },
	{ id: 'moisturizing-shampoo', name: 'Lumé Hair Moisturizing Shampoo', price: 22, image: shampooImg, category: 'hair-care' },
	{ id: 'heat-guard-spray', name: 'Lumé Hair Heat Guard Spray', price: 18, image: heatGuardImg, category: 'hair-care' },
	{ id: 'grow-edge-stimulator', name: 'Lumé Hair Grow Edge Stimulator', price: 32, image: edgeImg, category: 'hair-care' }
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
		image: brazilianImg,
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
		image: straightImg,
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
		image: waterWaveImg,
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
		image: curlyImg,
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
		image: kinkyImg,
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
export function searchCatalog(query: string, items: CatalogItem[] = catalog): CatalogItem[] {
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
