<script lang="ts">
	import LegalPage from '#lib/components/LegalPage.svelte';

	// PLACEHOLDER TEXT: have these terms written or reviewed by a lawyer before launch.
	const sections = [
		{ id: 'overview', heading: 'Overview', paragraphs: ['These terms apply to your use of the Lumé Hair website and any purchase you make from us. By placing an order you agree to them, so please read them carefully.'] },
		{ id: 'orders', heading: 'Orders & Pricing', paragraphs: ['All prices are shown in US dollars and include any applicable discounts. We reserve the right to refuse or cancel an order, for example if a product is out of stock or a pricing error has occurred. If we cancel after payment, you will receive a full refund.'] },
		{ id: 'shipping', heading: 'Shipping', paragraphs: ['Orders ship within 1–2 business days. Delivery times are estimates and may vary during busy periods. Full details are on our Support page.'] },
		{ id: 'returns', heading: 'Returns & Refunds', paragraphs: ['Unworn items in their original packaging can be returned within 30 days of delivery.'], list: ['Lace must be uncut and the hair unaltered (not dyed, cut or heat-styled).', 'Hair care products must be unopened.', 'Refunds are issued to the original payment method within 5–10 business days of us receiving the return.'] },
		{ id: 'products', heading: 'Product Information', paragraphs: ['We do our best to show colours and textures accurately, but screens vary and natural hair can differ slightly from photos.'] },
		{ id: 'liability', heading: 'Liability', paragraphs: ['To the extent permitted by law, our liability for any order is limited to the amount you paid for it.'] },
		{ id: 'changes', heading: 'Changes to These Terms', paragraphs: ['We may update these terms from time to time. The version on this page at the time of your order applies to that order.'] }
	];
</script>

<LegalPage
	title="Terms & Conditions"
	intro="The terms that apply when you shop with Lumé Hair."
	updated="December 2026"
	{sections}
/>
