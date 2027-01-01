/**
 * Single source of truth for prices: product options, shipping and promo codes.
 * Used by the browser for display AND by the server (/api/checkout) to compute what Stripe charges,
 * so a tampered cart can never change the amount. Placeholder values: set real prices here.
 */
import type { CategoryId, CatalogItem } from './data/catalog.ts';

// ---------- Product options ----------

export type Choice = { label: string; extra: number };
export type OptionGroup = { name: string; choices: Choice[] };

const lengths = (from: number, to: number, step: number): Choice[] =>
	Array.from({ length: (to - from) / 2 + 1 }, (_, i) => ({ label: `${from + i * 2}"`, extra: i * step }));

export const optionsFor: Record<CategoryId, OptionGroup[]> = {
	wigs: [
		{ name: 'Length', choices: lengths(16, 26, 20) },
		{
			name: 'Density',
			choices: [
				{ label: '150%', extra: 0 },
				{ label: '180%', extra: 25 },
				{ label: '250%', extra: 60 }
			]
		}
	],
	bundles: [{ name: 'Length', choices: lengths(14, 24, 12) }],
	closures: [{ name: 'Length', choices: lengths(12, 20, 10) }],
	'hair-care': []
};

/** The options a product offers: its own if set in /admin, otherwise its category's standard ones. */
export const groupsFor = (item: Pick<CatalogItem, 'category' | 'options'>): OptionGroup[] =>
	item.options ?? optionsFor[item.category];

/** Unit price for a product with the given option labels, or null if the id/options are invalid or it's sold out. */
export function unitPrice(
	products: CatalogItem[],
	id: string,
	options: Record<string, string>
): { item: CatalogItem; price: number } | null {
	const item = products.find((p) => p.id === id);
	if (!item || !item.inStock) return null;
	let price = item.price;
	const groups = groupsFor(item);
	if (Object.keys(options).length !== groups.length) return null;
	for (const g of groups) {
		const choice = g.choices.find((c) => c.label === options[g.name]);
		if (!choice) return null;
		price += choice.extra;
	}
	return { item, price };
}

// ---------- Shipping ----------

export const FREE_SHIPPING_THRESHOLD = 150;

export type ShippingMethodId = 'standard' | 'express' | 'international';

export const shippingMethods: Record<
	ShippingMethodId,
	{ label: string; time: string; days: [number, number]; price: (subtotal: number) => number }
> = {
	standard: { label: 'Standard', time: '3–5 business days', days: [3, 5], price: (s) => (s >= FREE_SHIPPING_THRESHOLD ? 0 : 12) },
	express: { label: 'Express', time: '1–2 business days', days: [1, 2], price: () => 25 },
	international: { label: 'International', time: '7–14 business days', days: [7, 14], price: () => 30 }
};

export const DOMESTIC_COUNTRY = 'United States';

export const methodsFor = (country: string): ShippingMethodId[] =>
	country === DOMESTIC_COUNTRY ? ['standard', 'express'] : ['international'];

// ---------- Promo codes ----------

/** Placeholder codes: code → percent off. Real codes are better managed as Stripe promotion codes. */
export const promoCodes: Record<string, number> = { WELCOME10: 10 };

export const discountFor = (subtotal: number, promo: string | null | undefined) =>
	promo && promoCodes[promo] ? Math.round((subtotal * promoCodes[promo]) / 100) : 0;
