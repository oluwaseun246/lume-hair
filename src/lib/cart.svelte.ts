/**
 * Minimal client-side cart, persisted to localStorage.
 * Placeholder until checkout (Shopify, Stripe…) is connected.
 * Server renders an empty cart; call `cart.load()` once mounted to restore it.
 */
export type CartLine = {
	/** Product id + chosen options, so the same wig in two lengths is two lines. */
	key: string;
	id: string;
	name: string;
	image: string;
	price: number;
	options: Record<string, string>;
	qty: number;
};

const STORAGE_KEY = 'lume-cart';

import { FREE_SHIPPING_THRESHOLD, shippingMethods } from './pricing.ts';

export { FREE_SHIPPING_THRESHOLD };
export const MAX_QTY = 10;

class Cart {
	lines = $state<CartLine[]>([]);
	count = $derived(this.lines.reduce((n, l) => n + l.qty, 0));
	subtotal = $derived(this.lines.reduce((n, l) => n + l.qty * l.price, 0));
	/** Standard shipping estimate for the cart page; checkout picks the actual method. */
	shipping = $derived(this.lines.length === 0 ? 0 : shippingMethods.standard.price(this.subtotal));
	total = $derived(this.subtotal + this.shipping);
	/** False until the saved cart has been read, so pages can avoid flashing "empty". */
	ready = $state(false);

	load() {
		if (this.ready) return;
		this.ready = true;
		try {
			const saved = localStorage.getItem(STORAGE_KEY);
			if (saved) this.lines = JSON.parse(saved);
		} catch {
			// Corrupt or blocked storage: start empty.
		}
	}

	add(line: Omit<CartLine, 'key'>) {
		const key = [line.id, ...Object.entries(line.options).map(([k, v]) => `${k}=${v}`)].join('|');
		const existing = this.lines.find((l) => l.key === key);
		if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + line.qty);
		else this.lines.push({ ...line, key });
		this.#save();
	}

	setQty(key: string, qty: number) {
		const line = this.lines.find((l) => l.key === key);
		if (!line) return;
		line.qty = Math.max(1, Math.min(MAX_QTY, qty));
		this.#save();
	}

	remove(key: string) {
		this.lines = this.lines.filter((l) => l.key !== key);
		this.#save();
	}

	clear() {
		this.lines = [];
		this.#save();
	}

	#save() {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(this.lines));
		} catch {
			// Storage full or blocked; the cart still works for this visit.
		}
	}
}

export const cart = new Cart();
