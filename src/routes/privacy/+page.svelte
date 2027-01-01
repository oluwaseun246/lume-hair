<script lang="ts">
	import { site } from '#lib/site.ts';
	import LegalPage from '#lib/components/LegalPage.svelte';

	// Describes how this website actually handles data (Supabase, Stripe, Google, Netlify).
	// Have it reviewed for your country's rules (e.g. GDPR, CCPA, NDPR) before launch.
	const sections = [
		{
			id: 'introduction',
			heading: 'Introduction',
			paragraphs: [
				`Your privacy matters to us. This policy explains what personal information ${site.name} collects when you use this website, why we collect it, who helps us process it and how you can control it.`
			]
		},
		{
			id: 'collect',
			heading: 'Information We Collect',
			paragraphs: ['We only collect what we need to run the store and look after you:'],
			list: [
				'Account details: your name, email address and password (stored securely and never visible to us) when you create an account. If you sign in with Google, we receive your name, email address and profile photo from Google.',
				'Order details: your email, shipping address, phone number (optional), the items you buy and the amount paid.',
				'Payment details: entered directly on Stripe’s secure payment page. We never see or store your full card number.',
				'Your wishlist, saved to your account when you are signed in.',
				'Messages you send through our contact form, and your email address if you subscribe to our newsletter.'
			]
		},
		{
			id: 'use',
			heading: 'How We Use It',
			paragraphs: [
				'We use your information to create and secure your account, process and deliver your orders, show your order history and wishlist, answer your questions and, only if you opt in, send you news and offers. We do not use it for advertising profiles.'
			]
		},
		{
			id: 'sharing',
			heading: 'Who We Share It With',
			paragraphs: ['We never sell your personal information. We share it only with the services that run the store, and only as much as they need:'],
			list: [
				'Stripe: processes payments and keeps our record of each order.',
				'Supabase: stores customer accounts and sign-in.',
				'Google: only if you choose “Continue with Google”.',
				'Netlify: hosts this website and receives contact form and newsletter submissions.',
				'Delivery partners: receive your name, address and phone number to deliver your order.'
			]
		},
		{
			id: 'storage',
			heading: 'Cookies & Local Storage',
			paragraphs: [
				'We don’t use advertising or tracking cookies. Your browser stores your cart, your sign-in session and a copy of your wishlist so they are still there when you come back. You can clear these at any time in your browser settings; signing out removes your wishlist from the device.'
			]
		},
		{
			id: 'retention',
			heading: 'How Long We Keep It',
			paragraphs: [
				'We keep your account until you ask us to delete it. Order and payment records are kept for as long as tax and accounting laws require.'
			]
		},
		{
			id: 'rights',
			heading: 'Your Rights',
			paragraphs: [
				'You can ask to see, correct, export or delete the personal information we hold about you, and unsubscribe from emails at any time using the link in every email. You can update your name and password yourself on your account page.'
			]
		},
		{
			id: 'contact',
			heading: 'Contact',
			paragraphs: ['For any privacy question or request, contact us through our Contact page and we will reply within 30 days.']
		}
	];
</script>

<LegalPage
	title="Privacy Policy"
	intro="How we collect, use and protect your personal information."
	updated="January 2027"
	{sections}
/>
