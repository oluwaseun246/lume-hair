/** Database shapes for products and settings, shared by the shop, the server and /admin. */
import { careTypes, type CatalogItem, type CategoryId, type TextureId, type CareTypeId, type Badge } from '#lib/data/catalog.ts';
export type { SiteSettings } from '#lib/site.ts';

/** A row of the `products` table (see supabase/setup.sql). */
export type ProductRow = {
	id: string;
	name: string;
	price: number;
	compare_at: number | null;
	category: CategoryId;
	texture: TextureId | null;
	/** Added after the first version of setup.sql; missing on older databases. */
	care_type?: string | null;
	/** Per-product options and details (jsonb); null = the category's standard ones. */
	options?: unknown;
	specs?: unknown;
	badge: Badge | null;
	description: string;
	images: string[];
	in_stock: boolean;
	published: boolean;
	featured: boolean;
	sort: number;
	created_at?: string;
	updated_at?: string;
};

export function rowToProduct(r: ProductRow): CatalogItem {
	const images = (r.images ?? []).filter(Boolean);
	return {
		id: r.id,
		name: r.name,
		price: Number(r.price),
		compareAt: r.compare_at ? Number(r.compare_at) : undefined,
		image: images[0] ?? '/samples/placeholder.svg',
		images,
		category: r.category,
		texture: r.texture ?? undefined,
		careType: careTypes.some((t) => t.id === r.care_type) ? (r.care_type as CareTypeId) : undefined,
		badge: r.badge ?? undefined,
		description: r.description ?? '',
		inStock: r.in_stock,
		featured: r.featured,
		options: cleanOptions(r.options),
		specs: cleanSpecs(r.specs)
	};
}

/** Option groups from the database, checked (bad data falls back to the category's standard options). */
function cleanOptions(v: unknown): CatalogItem['options'] {
	if (!Array.isArray(v)) return undefined;
	const groups = v
		.filter((g) => g && typeof g.name === 'string' && g.name.trim() && Array.isArray(g.choices))
		.map((g) => ({
			name: String(g.name).trim(),
			choices: (g.choices as { label?: unknown; extra?: unknown }[])
				.filter((c) => c && typeof c.label === 'string' && c.label.trim())
				.map((c) => ({ label: String(c.label).trim(), extra: Math.max(0, Number(c.extra) || 0) }))
		}))
		.filter((g) => g.choices.length);
	return groups;
}

function cleanSpecs(v: unknown): CatalogItem['specs'] {
	if (!Array.isArray(v)) return undefined;
	return v
		.filter((r) => Array.isArray(r) && typeof r[0] === 'string' && typeof r[1] === 'string' && r[0].trim())
		.map((r) => [String(r[0]).trim(), String(r[1]).trim()] as [string, string]);
}

export function productToRow(p: CatalogItem, extra: { published?: boolean; sort?: number } = {}): ProductRow {
	return {
		id: p.id,
		name: p.name,
		price: p.price,
		compare_at: p.compareAt ?? null,
		category: p.category,
		texture: p.texture ?? null,
		care_type: p.category === 'hair-care' ? (p.careType ?? null) : null,
		badge: p.badge ?? null,
		description: p.description,
		images: p.images,
		options: p.options ?? null,
		specs: p.specs ?? null,
		in_stock: p.inStock,
		published: extra.published ?? true,
		featured: p.featured,
		sort: extra.sort ?? 0
	};
}

/** "Silk Straight Bundles (3 pcs)" → "silk-straight-bundles-3-pcs" */
export const slugify = (s: string) =>
	s
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 80);
