/**
 * Store admin (/admin): who may use it, and reading/writing products, photos and settings.
 * Writes go straight to Supabase with the admin's own session; the database's security rules
 * (supabase/setup.sql) refuse them for anyone who isn't in the `admins` table.
 */
import { getSupabase } from './supabase.ts';
import { productToRow, rowToProduct, type ProductRow, type SiteSettings } from './store-types.ts';
import type { CatalogItem } from './data/catalog.ts';
import type { Order } from './orders.svelte.ts';

export type OrdersResult = { orders: Order[]; stripeMode: 'test' | 'live' | null };

export type AdminStatus =
	| 'checking'
	/** Supabase keys missing. */
	| 'unavailable'
	/** supabase/setup.sql hasn't been run. */
	| 'needs-setup'
	| 'not-admin'
	| 'admin';

/** A product as edited in the admin (includes the fields shoppers never see). */
export type AdminProduct = CatalogItem & { published: boolean; sort: number; updatedAt?: string };

const toAdmin = (r: ProductRow): AdminProduct => ({
	...rowToProduct(r),
	published: r.published,
	sort: r.sort,
	updatedAt: r.updated_at
});

/** Postgres "relation does not exist" / PostgREST "table not in schema cache": setup.sql not run. */
const isMissingTable = (e: { code?: string; message?: string } | null) =>
	!!e && (e.code === '42P01' || e.code === 'PGRST205' || /does not exist|schema cache/i.test(e.message ?? ''));

function db() {
	const supabase = getSupabase();
	if (!supabase) throw new Error('Supabase is not configured.');
	return supabase;
}

/** Turns database errors into messages a store owner can act on. */
function friendly(e: { code?: string; message?: string }): Error {
	if (e.code === '23505') return new Error('A product with this web address already exists. Change the web address (slug).');
	if (e.code === '42501' || /row-level security|permission/i.test(e.message ?? ''))
		return new Error('You don’t have permission to do that. Make sure your email is in the admins list.');
	if (e.code === 'PGRST204' || /care_type|'options'|'specs'/.test(e.message ?? ''))
		return new Error(
			'The database needs a small update. In Supabase → SQL Editor, run: alter table public.products add column if not exists care_type text, add column if not exists options jsonb, add column if not exists specs jsonb; notify pgrst, \'reload schema\';'
		);
	if (e.code === '23514') return new Error('One of the values isn’t allowed. Check the price, category and web address.');
	return new Error(e.message || 'Something went wrong. Please try again.');
}

class Admin {
	status = $state<AdminStatus>('checking');
	#checkedFor: string | null = null;

	/** Works out whether the signed-in user can use the admin. Cheap to call repeatedly. */
	async check(userEmail: string | null) {
		const supabase = getSupabase();
		if (!supabase) {
			this.status = 'unavailable';
			return;
		}
		if (!userEmail) {
			this.#checkedFor = null;
			this.status = 'not-admin';
			return;
		}
		if (this.#checkedFor === userEmail && this.status !== 'checking') return;
		this.#checkedFor = userEmail;
		this.status = 'checking';
		const { data, error } = await supabase.rpc('is_admin');
		if (error) this.status = isMissingTable(error) || error.code === 'PGRST202' ? 'needs-setup' : 'not-admin';
		else this.status = data ? 'admin' : 'not-admin';
	}

	// ---------- Products ----------

	async listProducts(): Promise<AdminProduct[]> {
		const { data, error } = await db()
			.from('products')
			.select('*')
			.order('sort', { ascending: true })
			.order('created_at', { ascending: false });
		if (error) throw friendly(error);
		return (data as ProductRow[]).map(toAdmin);
	}

	async getProduct(id: string): Promise<AdminProduct | null> {
		const { data, error } = await db().from('products').select('*').eq('id', id).maybeSingle();
		if (error) throw friendly(error);
		return data ? toAdmin(data as ProductRow) : null;
	}

	/** Creates (no `originalId`) or updates a product; changing the slug renames it. */
	async saveProduct(p: AdminProduct, originalId?: string) {
		const row = productToRow(p, { published: p.published, sort: p.sort });
		const supabase = db();
		if (originalId) {
			const { error } = await supabase.from('products').update(row).eq('id', originalId);
			if (error) throw friendly(error);
		} else {
			const { error } = await supabase.from('products').insert(row);
			if (error) throw friendly(error);
		}
	}

	async updateFields(id: string, fields: Partial<Pick<ProductRow, 'published' | 'in_stock' | 'featured' | 'sort'>>) {
		const { error } = await db().from('products').update(fields).eq('id', id);
		if (error) throw friendly(error);
	}

	async deleteProduct(p: AdminProduct) {
		const supabase = db();
		const { error } = await supabase.from('products').delete().eq('id', p.id);
		if (error) throw friendly(error);
		// Remove its uploaded photos too (sample photos live in /static and are left alone).
		const paths = p.images.map(storagePath).filter((x): x is string => !!x);
		if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
	}

	/** Adds the demo products, for a store that's just been set up. */
	async importSamples(samples: CatalogItem[]) {
		const rows = samples.map((p, i) => productToRow(p, { published: true, sort: (i + 1) * 10 }));
		const { error } = await db().from('products').upsert(rows, { onConflict: 'id', ignoreDuplicates: true });
		if (error) throw friendly(error);
	}

	// ---------- Photos ----------

	/** Uploads a photo and returns its public URL. */
	async uploadImage(file: File, productId: string): Promise<string> {
		if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) throw new Error(`${file.name}: use a JPG, PNG, WebP or AVIF photo.`);
		if (file.size > 5 * 1024 * 1024) throw new Error(`${file.name} is larger than 5 MB. Please use a smaller photo.`);
		const supabase = db();
		const ext = file.type.split('/')[1].replace('jpeg', 'jpg');
		const path = `${productId || 'new'}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
		const { error } = await supabase.storage.from(BUCKET).upload(path, file, { cacheControl: '31536000', contentType: file.type });
		if (error) throw friendly(error);
		return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
	}

	async removeImage(url: string) {
		const path = storagePath(url);
		if (path) await db().storage.from(BUCKET).remove([path]);
	}

	// ---------- Settings ----------

	async getSettings(): Promise<Partial<SiteSettings>> {
		const { data, error } = await db().from('settings').select('data').eq('id', 1).maybeSingle();
		if (error) throw friendly(error);
		return (data?.data ?? {}) as Partial<SiteSettings>;
	}

	async saveSettings(settings: SiteSettings) {
		const { error } = await db().from('settings').update({ data: settings }).eq('id', 1);
		if (error) throw friendly(error);
	}

	/** Access token for the admin's calls to /api/admin/*. */
	async token(): Promise<string | null> {
		const { data } = await db().auth.getSession();
		return data.session?.access_token ?? null;
	}

	// ---------- Orders (from Stripe, via /api/admin/orders) ----------

	#ordersCache = new Map<number, { at: number; result: Promise<OrdersResult> }>();

	/** Paid orders from the last `days` days, newest first. Cached for a minute between pages. */
	orders(days = 365, fresh = false): Promise<OrdersResult> {
		const hit = this.#ordersCache.get(days);
		if (hit && !fresh && Date.now() - hit.at < 60_000) return hit.result;
		const result = (async () => {
			const res = await fetch(`/api/admin/orders?days=${days}`, { headers: { authorization: `Bearer ${await this.token()}` } });
			if (!res.ok) throw new Error(res.status === 403 ? 'Your account can’t see orders.' : 'Couldn’t load orders from Stripe. Try again.');
			return (await res.json()) as OrdersResult;
		})();
		result.catch(() => this.#ordersCache.delete(days));
		this.#ordersCache.set(days, { at: Date.now(), result });
		return result;
	}

	/** Marks an order Processing / Shipped / Delivered, with an optional tracking number. */
	async updateOrder(paymentIntentId: string, status: Order['status'], tracking: string) {
		const res = await fetch('/api/admin/orders', {
			method: 'PATCH',
			headers: { authorization: `Bearer ${await this.token()}`, 'content-type': 'application/json' },
			body: JSON.stringify({ paymentIntentId, status, tracking })
		});
		if (!res.ok) throw new Error('Couldn’t update the order. Try again.');
		this.#ordersCache.clear();
	}
}

const BUCKET = 'product-images';

/** "https://…/storage/v1/object/public/product-images/abc/1.webp" → "abc/1.webp" (null for other URLs). */
function storagePath(url: string): string | null {
	const marker = `/storage/v1/object/public/${BUCKET}/`;
	const i = url.indexOf(marker);
	return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length));
}

export const admin = new Admin();
