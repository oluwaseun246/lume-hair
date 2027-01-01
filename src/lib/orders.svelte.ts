/**
 * Orders placed through checkout, persisted to localStorage.
 *
 * Payments themselves (and the store's record of every order) live in the Stripe Dashboard.
 * TODO: save orders to the customer's account so they show on every device.
 */
import type { CartLine } from './cart.svelte.ts';
import { shippingMethods, type ShippingMethodId } from './pricing.ts';

export { shippingMethods, promoCodes, type ShippingMethodId } from './pricing.ts';

export type Address = {
	firstName: string;
	lastName: string;
	address1: string;
	address2: string;
	city: string;
	region: string;
	postalCode: string;
	country: string;
	phone: string;
};

export type Order = {
	id: string;
	placedAt: string;
	email: string;
	address: Address;
	shipping: ShippingMethodId;
	/** 'stripe' when paid through Stripe; 'card' / 'paypal' in test mode. */
	payment: 'stripe' | 'card' | 'paypal';
	paymentIntentId?: string;
	lines: CartLine[];
	subtotal: number;
	discount: number;
	promo?: string;
	shippingCost: number;
	total: number;
	status: 'Awaiting payment' | 'Processing' | 'Shipped' | 'Delivered';
	/** Tracking number or link, added by the store in /admin → Orders. */
	tracking?: string;
};

const KEY = 'lume-orders';

class Orders {
	/** Orders placed on this device (includes test-mode orders and ones still awaiting payment). */
	list = $state<Order[]>([]);
	/** The signed-in customer's paid orders from Stripe, on any device. */
	remote = $state<Order[]>([]);
	ready = $state(false);
	/** True while the account's order history is being fetched. */
	syncing = $state(false);

	/** Fetch the signed-in customer's order history (see /api/orders). */
	async sync(accessToken: string | null) {
		if (!accessToken) {
			this.remote = [];
			return;
		}
		this.syncing = true;
		try {
			const res = await fetch('/api/orders', { headers: { authorization: `Bearer ${accessToken}` } });
			if (res.ok) this.remote = (await res.json()).orders ?? [];
		} catch {
			// Offline: keep what we have.
		} finally {
			this.syncing = false;
		}
	}

	load() {
		if (this.ready) return;
		try {
			this.list = JSON.parse(localStorage.getItem(KEY) ?? '[]');
		} catch {
			this.list = [];
		}
		this.ready = true;
	}

	place(
		order: Omit<Order, 'id' | 'placedAt' | 'status'>,
		opts: { id?: string; status?: Order['status'] } = {}
	): Order {
		const full: Order = {
			...order,
			id: opts.id ?? `LH-${Math.floor(10000 + Math.random() * 90000)}`,
			placedAt: new Date().toISOString(),
			status: opts.status ?? 'Processing'
		};
		this.list = [full, ...this.list.filter((o) => o.id !== full.id)];
		this.#save();
		return full;
	}

	/** Payment confirmed (shown to the shopper; the webhook is the authoritative record). */
	markPaid(id: string, paymentIntentId?: string) {
		const o = this.list.find((x) => x.id === id);
		if (!o || o.status !== 'Awaiting payment') return;
		o.status = 'Processing';
		if (paymentIntentId) o.paymentIntentId = paymentIntentId;
		this.#save();
	}

	remove(id: string) {
		this.list = this.list.filter((o) => o.id !== id);
		this.#save();
	}

	#save() {
		try {
			localStorage.setItem(KEY, JSON.stringify(this.list));
		} catch {
			// Storage blocked: orders still show for this visit.
		}
	}

	/** The Stripe copy of a paid order wins over the local one. */
	find(id: string) {
		return this.remote.find((o) => o.id === id) ?? this.list.find((o) => o.id === id);
	}

	/** The signed-in customer's orders: their history from Stripe plus any placed on this device. Newest first. */
	forEmail(email: string) {
		const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
		const mine = (o: Order) =>
			o.email.toLowerCase() === email.toLowerCase() &&
			// A payment page left unpaid for a day has expired: stop listing it.
			!(o.status === 'Awaiting payment' && Date.parse(o.placedAt) < dayAgo);
		const byId = new Map<string, Order>();
		for (const o of this.list.filter(mine)) byId.set(o.id, o);
		for (const o of this.remote) byId.set(o.id, o);
		return [...byId.values()].sort((a, b) => b.placedAt.localeCompare(a.placedAt));
	}
}

export const orders = new Orders();

/** "Tue, Dec 30 – Fri, Jan 2" delivery window from today, skipping weekends. */
export function deliveryWindow(method: ShippingMethodId, from = new Date()) {
	const addBusinessDays = (d: Date, n: number) => {
		const r = new Date(d);
		while (n > 0) {
			r.setDate(r.getDate() + 1);
			if (r.getDay() !== 0 && r.getDay() !== 6) n--;
		}
		return r;
	};
	const fmt = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
	const [a, b] = shippingMethods[method].days;
	return `${fmt(addBusinessDays(from, a))} – ${fmt(addBusinessDays(from, b))}`;
}
