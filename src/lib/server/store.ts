/**
 * Products and store settings, read from Supabase on the server.
 *
 * Until the database is set up (supabase/setup.sql), the shop shows the sample catalogue and the
 * defaults in src/lib/site.ts, so the demo keeps working.
 */
import { createClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY } from '$app/env/public';
import { sampleCatalog, type CatalogItem } from '#lib/data/catalog.ts';
import { rowToProduct, type ProductRow, type SiteSettings } from '#lib/store-types.ts';

const db =
	PUBLIC_SUPABASE_URL && PUBLIC_SUPABASE_PUBLISHABLE_KEY
		? createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
				auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
			})
		: null;

export type StoreData = {
	/** Published products (named `catalog` so pages can still return their own `products`). */
	catalog: CatalogItem[];
	settings: Partial<SiteSettings>;
	/** 'database' once supabase/setup.sql has run; 'samples' before that. */
	source: 'database' | 'samples';
};

/** Published products, in the order set in /admin. */
export async function getProducts(): Promise<{ products: CatalogItem[]; source: StoreData['source'] }> {
	if (!db) return { products: sampleCatalog, source: 'samples' };
	const { data, error } = await db
		.from('products')
		.select('*')
		.eq('published', true)
		.order('sort', { ascending: true })
		.order('created_at', { ascending: false });
	// Table missing (database not set up yet): fall back to the demo catalogue.
	if (error) return { products: sampleCatalog, source: 'samples' };
	return { products: (data as ProductRow[]).map(rowToProduct), source: 'database' };
}

/** Store details edited in /admin → Settings (merged over the defaults in site.ts). */
export async function getSettings(): Promise<Partial<SiteSettings>> {
	if (!db) return {};
	const { data, error } = await db.from('settings').select('data').eq('id', 1).maybeSingle();
	if (error || !data) return {};
	return (data.data ?? {}) as Partial<SiteSettings>;
}

export async function getStore(): Promise<StoreData> {
	const [{ products, source }, settings] = await Promise.all([getProducts(), getSettings()]);
	return { catalog: products, settings, source };
}
