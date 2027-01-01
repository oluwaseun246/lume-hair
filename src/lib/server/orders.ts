/** Rebuilds orders from Stripe Checkout Sessions (Stripe is the store's record of paid orders). */
import type Stripe from 'stripe';
import type { CatalogItem } from '#lib/data/catalog.ts';
import { shippingMethods, type ShippingMethodId } from '#lib/pricing.ts';
import type { Order } from '#lib/orders.svelte.ts';

const countryNames: Record<string, string> = {
	US: 'United States',
	CA: 'Canada',
	GB: 'United Kingdom',
	NG: 'Nigeria',
	GH: 'Ghana',
	ZA: 'South Africa'
};

/** Set by the store in /admin → Orders; saved on the Stripe payment's metadata. */
export const fulfillmentStatuses = ['Processing', 'Shipped', 'Delivered'] as const;
export type FulfillmentStatus = (typeof fulfillmentStatuses)[number];

type LineMeta = { id: string; o: Record<string, string>; q: number; p: number };

export function toOrder(session: Stripe.Checkout.Session, catalog: CatalogItem[]): Order | null {
	const meta = session.metadata ?? {};
	if (!meta.order_id) return null;
	const intent = typeof session.payment_intent === 'object' ? session.payment_intent : null;
	const ship = intent?.shipping;
	const [firstName = '', ...rest] = (ship?.name ?? '').split(' ');

	const lines = Object.keys(meta)
		.filter((k) => k.startsWith('line_'))
		.sort((a, b) => Number(a.slice(5)) - Number(b.slice(5)))
		.flatMap((k) => {
			try {
				const l: LineMeta = JSON.parse(meta[k]);
				const item = catalog.find((c) => c.id === l.id);
				const key = [l.id, ...Object.entries(l.o).map(([n, v]) => `${n}=${v}`)].join('|');
				return [{ key, id: l.id, name: item?.name ?? l.id, image: item?.image ?? '', price: l.p, options: l.o, qty: l.q }];
			} catch {
				return [];
			}
		});

	const cents = (n: number | null | undefined) => (n ?? 0) / 100;
	const shippingId = (meta.shipping_method in shippingMethods ? meta.shipping_method : 'standard') as ShippingMethodId;

	return {
		id: meta.order_id,
		placedAt: new Date(session.created * 1000).toISOString(),
		email: session.customer_details?.email ?? session.customer_email ?? '',
		address: {
			firstName,
			lastName: rest.join(' '),
			address1: ship?.address?.line1 ?? '',
			address2: ship?.address?.line2 ?? '',
			city: ship?.address?.city ?? '',
			region: ship?.address?.state ?? '',
			postalCode: ship?.address?.postal_code ?? '',
			country: countryNames[ship?.address?.country ?? ''] ?? ship?.address?.country ?? '',
			phone: ship?.phone ?? ''
		},
		shipping: shippingId,
		payment: 'stripe',
		paymentIntentId: intent?.id,
		lines,
		subtotal: cents(session.amount_subtotal),
		discount: cents(session.total_details?.amount_discount),
		promo: meta.promo || undefined,
		shippingCost: cents(session.total_details?.amount_shipping),
		total: cents(session.amount_total),
		status: fulfillmentStatuses.includes(intent?.metadata?.fulfillment as FulfillmentStatus)
			? (intent!.metadata.fulfillment as FulfillmentStatus)
			: 'Processing',
		tracking: intent?.metadata?.tracking || undefined
	};
}

