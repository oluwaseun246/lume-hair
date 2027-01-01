<script lang="ts">
	import { site } from '#lib/site.ts';
	import LegalPage from '#lib/components/LegalPage.svelte';

	// Matches Stripe Checkout. If you switch payment methods on or off in the Stripe Dashboard
	// (Settings → Payment methods), update the list below.
	const sections = [
		{
			id: 'accepted',
			heading: 'Accepted Payment Methods',
			paragraphs: ['You pay on Stripe’s secure payment page, which shows the options available for your device and country, including:'],
			list: [
				'Visa, Mastercard, American Express and Discover',
				'Apple Pay and Google Pay',
				'Link, Stripe’s one-click checkout',
				'Pay-later options such as Klarna, where available'
			]
		},
		{
			id: 'instalments',
			heading: 'Pay in Instalments',
			paragraphs: [
				`Where a pay-later option such as Klarna is offered at checkout, you can spread the cost of your order. Approval and any fees are set by the provider, not by ${site.name}.`
			]
		},
		{
			id: 'security',
			heading: 'Secure Checkout',
			paragraphs: [
				`Payments are processed by Stripe, which is certified to the highest level of payment security (PCI DSS Level 1). Your card details go straight to Stripe over an encrypted connection; ${site.name} never sees or stores your full card number.`
			]
		},
		{
			id: 'currency',
			heading: 'Currency',
			paragraphs: ['Prices are charged in US dollars. If your card is in another currency, your bank converts the amount and may charge a small fee.']
		},
		{
			id: 'receipts',
			heading: 'Receipts',
			paragraphs: ['A receipt is emailed to you after payment, and your orders appear on your account page when you sign in with the same email address.']
		},
		{
			id: 'issues',
			heading: 'Payment Issues',
			paragraphs: [
				'If a payment is declined, you are not charged and your cart is kept. Check your card details or try another method. Still stuck? Contact us and include your order number if you have one.'
			]
		}
	];
</script>

<LegalPage
	title="Payment Methods"
	intro="Ways to pay, instalment options and how we keep checkout secure."
	updated="January 2027"
	{sections}
/>
