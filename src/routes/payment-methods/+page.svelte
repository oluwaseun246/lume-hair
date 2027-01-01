<script lang="ts">
	import LegalPage from '#lib/components/LegalPage.svelte';

	// PLACEHOLDER: update once the checkout provider and accepted methods are confirmed.
	const sections = [
		{ id: 'accepted', heading: 'Accepted Payment Methods', paragraphs: ['We accept the following payment methods at checkout:'], list: ['Visa, Mastercard, American Express and Discover', 'Apple Pay and Google Pay', 'PayPal', 'Shop Pay'] },
		{ id: 'instalments', heading: 'Pay in Instalments', paragraphs: ['Spread the cost of your order with interest-free instalments, available at checkout on eligible orders. Approval is subject to the provider’s terms.'] },
		{ id: 'security', heading: 'Secure Checkout', paragraphs: ['All payments are processed over an encrypted connection by our payment provider. Lumé Hair never sees or stores your full card details.'] },
		{ id: 'currency', heading: 'Currency', paragraphs: ['Prices are charged in US dollars. If your card is in another currency, your bank will convert the amount and may charge a small fee.'] },
		{ id: 'issues', heading: 'Payment Issues', paragraphs: ['If a payment is declined, check your billing details or try another method. Still stuck? Our team is happy to help.'] }
	];
</script>

<LegalPage
	title="Payment Methods"
	intro="Ways to pay, instalment options and how we keep checkout secure."
	updated="December 2026"
	{sections}
/>
