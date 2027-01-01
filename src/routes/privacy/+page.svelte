<script lang="ts">
	import LegalPage from '#lib/components/LegalPage.svelte';

	// PLACEHOLDER TEXT: have this policy written or reviewed by a lawyer before launch.
	const sections = [
		{ id: 'introduction', heading: 'Introduction', paragraphs: ['Your privacy matters to us. This policy explains what personal information we collect, why we collect it and how you can control it.'] },
		{ id: 'collect', heading: 'Information We Collect', paragraphs: ['We only collect what we need to run the store and look after you:'], list: ['Contact details you give us, such as your name, email and shipping address.', 'Order history and the items in your cart or wishlist.', 'Messages you send through our contact form.', 'Basic analytics about how the site is used, such as pages visited.'] },
		{ id: 'use', heading: 'How We Use It', paragraphs: ['We use your information to process and deliver orders, respond to questions, improve the website and, if you opt in, send you our newsletter.'] },
		{ id: 'sharing', heading: 'Sharing', paragraphs: ['We never sell your personal information. We share it only with services that help us run the store, such as payment processors and delivery partners, and only as much as they need.'] },
		{ id: 'cookies', heading: 'Cookies & Local Storage', paragraphs: ['We store your cart, wishlist and sign-in state in your browser so they are still there when you come back. You can clear these at any time in your browser settings.'] },
		{ id: 'rights', heading: 'Your Rights', paragraphs: ['You can ask to see, correct or delete the personal information we hold about you, and unsubscribe from emails at any time using the link in every email.'] },
		{ id: 'contact', heading: 'Contact', paragraphs: ['For any privacy question or request, contact us through our Contact page.'] }
	];
</script>

<LegalPage
	title="Privacy Policy"
	intro="How we collect, use and protect your personal information."
	updated="December 2026"
	{sections}
/>
