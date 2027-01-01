/**
 * Orders placed through checkout, persisted to localStorage.
 *
 * TODO: orders should be created by the payment/commerce backend (Stripe, Shopify…)
 * after a successful payment, and fetched from there.
 */
import type { CartLine } from './cart.svelte.ts';
import { shippingMethods, type ShippingMethodId } from './pricing.ts';

export { shippingMethods, promoCodes, type ShippingMethodId } from './pricing.ts';

import { stripeEnabled } from './stripe-client.ts';

/** Without Stripe keys, checkout takes no payment and says so on screen. */
export const CHECKOUT_TEST_MODE = !stripeEnabled;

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
};

const KEY = 'lume-orders';

class Orders {
	list = $state<Order[]>([]);
	ready = $state(false);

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
		const o = this.find(id);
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

	find(id: string) {
		return this.list.find((o) => o.id === id);
	}

	/** Orders for an email (the signed-in user's). */
	forEmail(email: string) {
		return this.list.filter((o) => o.email.toLowerCase() === email.toLowerCase());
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
