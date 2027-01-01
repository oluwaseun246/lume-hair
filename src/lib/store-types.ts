/** Database shapes for products and settings, shared by the shop, the server and /admin. */
import type { CatalogItem, CategoryId, TextureId, Badge } from '#lib/data/catalog.ts';
export type { SiteSettings } from '#lib/site.ts';

/** A row of the `products` table (see supabase/setup.sql). */
export type ProductRow = {
	id: string;
	name: string;
	price: number;
	compare_at: number | null;
	category: CategoryId;
	texture: TextureId | null;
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
		badge: r.badge ?? undefined,
		description: r.description ?? '',
		inStock: r.in_stock,
		featured: r.featured
	};
}

export function productToRow(p: CatalogItem, extra: { published?: boolean; sort?: number } = {}): ProductRow {
	return {
		id: p.id,
		name: p.name,
		price: p.price,
		compare_at: p.compareAt ?? null,
		category: p.category,
		texture: p.texture ?? null,
		badge: p.badge ?? null,
		description: p.description,
		images: p.images,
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
