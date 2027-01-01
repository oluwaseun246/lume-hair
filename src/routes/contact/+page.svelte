<script lang="ts">
	import { site } from '#lib/site.ts';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import PageHero from '#lib/components/PageHero.svelte';
	import SectionHeading from '#lib/components/SectionHeading.svelte';
	import Button from '#lib/components/Button.svelte';
	import { submitForm } from '#lib/forms.ts';

	// Placeholder contact details: replace with the real ones.
	const channels = [
		{ label: 'Email', value: site.contact.email, href: `mailto:${site.contact.email}`, note: site.contact.emailNote },
		{ label: 'Phone / WhatsApp', value: site.contact.phone, href: `tel:${site.contact.phoneDial}`, note: site.contact.phoneNote },
		{ label: 'Studio', value: 'By appointment only', href: null, note: 'Fittings and consultations' },
		{ label: 'Instagram', value: site.social.instagram.handle, href: site.social.instagram.url, note: 'DMs open for styling questions' }
	];

	const topics = ['Order & shipping', 'Product advice', 'Returns & exchanges', 'Wholesale & partnerships', 'Something else'];

	const faqs = [
		{ q: 'How long does delivery take?', a: 'Orders ship within 1–2 business days. Standard delivery takes 3–5 business days, and you will receive a tracking link as soon as your order leaves our studio.' },
		{ q: 'Can I return a wig?', a: `Yes. Unworn pieces with the lace uncut and the original packaging can be returned within ${site.policies.returnDays} days for a full refund.` },
		{ q: 'Which texture is right for me?', a: 'Our Collections page has a texture guide comparing volume, upkeep and heat styling. You can also message us a photo of your natural hair for a personal match.' },
		{ q: 'Can I dye or heat-style my wig?', a: 'All of our hair is 100% human hair and can be coloured and heat-styled. Always use a heat protectant and keep tools under 180°C / 350°F.' },
		{ q: 'How long will my wig last?', a: `With proper care, most ${site.shortName} pieces last 12 months or more. Each order includes a care guide for its texture.` }
	];

	// ---------- Form ----------

	type Field = 'name' | 'email' | 'topic' | 'message';

	let form = $state({ name: '', email: '', topic: '', order: '', message: '' });
	let errors = $state<Partial<Record<Field, string>>>({});
	let status = $state<'idle' | 'sending' | 'sent'>('idle');
	let sendError = $state('');

	const needsOrder = $derived(form.topic === topics[0] || form.topic === topics[2]);

	function validate() {
		const e: typeof errors = {};
		if (!form.name.trim()) e.name = 'Please enter your name.';
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Please enter a valid email address.';
		if (!form.topic) e.topic = 'Please choose a topic.';
		if (form.message.trim().length < 10) e.message = 'Please write a little more (at least 10 characters).';
		errors = e;
		return Object.keys(e).length === 0;
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!validate()) {
			// Move focus to the first invalid field.
			const first = Object.keys(errors)[0];
			document.getElementById(`contact-${first}`)?.focus();
			return;
		}
		status = 'sending';
		sendError = '';
		try {
			await submitForm('contact', {
				name: form.name.trim(),
				email: form.email.trim(),
				topic: form.topic,
				order: needsOrder ? form.order.trim() : '',
				message: form.message.trim()
			});
			status = 'sent';
		} catch {
			status = 'idle';
			sendError = "Sorry, your message couldn't be sent. Please try again or email us directly.";
		}
	}

	function reset() {
		form = { name: '', email: '', topic: '', order: '', message: '' };
		errors = {};
		status = 'idle';
	}

	/** Clear a field's error as soon as the shopper edits it. */
	function clearError(e: Event) {
		const id = (e.target as HTMLElement).id;
		if (id.startsWith('contact-')) {
			const key = id.slice(8) as Field;
			if (errors[key]) errors = { ...errors, [key]: '' };
		}
	}
</script>

<svelte:head>
	<title>Contact Us — {site.name}</title>
	<meta
		name="description"
		content="Questions about an order, a texture or a fitting? Get in touch with the {site.name} team."
	/>
</svelte:head>

<Header />

<main>
	<PageHero
		title="Contact Us"
		description="Questions about an order, finding your texture or booking a fitting? We're here to help."
		crumbs={[{ label: 'Home', href: '/' }, { label: 'Contact' }]}
	/>

	<section class="contact" aria-labelledby="contact-title">
		<!-- Info -->
		<div class="info">
			<SectionHeading
				id="contact-title"
				align="left"
				eyebrow="Get in Touch"
				title="We'd Love to Hear From You"
				description="Send us a message and a member of our team will get back to you within one business day."
				descriptionWidth="460px"
			/>

			<ul class="channels">
				{#each channels as c (c.label)}
					<li>
						<p class="ch-label">{c.label}</p>
						{#if c.href}
							<a
								class="ch-value"
								href={c.href}
								target={c.href.startsWith('http') ? '_blank' : undefined}
								rel={c.href.startsWith('http') ? 'noopener noreferrer' : undefined}>{c.value}</a
							>
						{:else}
							<p class="ch-value">{c.value}</p>
						{/if}
						<p class="ch-note">{c.note}</p>
					</li>
				{/each}
			</ul>
		</div>

		<!-- Form -->
		<div class="form-card">
			{#if status === 'sent'}
				<div class="sent" role="status">
					<span class="tick" aria-hidden="true">
						<svg width="28" height="28" viewBox="0 0 28 28">
							<path d="M7 14.5l4.5 4.5L21 9.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</span>
					<h2>Thank you, {form.name.trim().split(' ')[0]}!</h2>
					<p>Your message is on its way. We'll reply to <strong>{form.email}</strong> within one business day.</p>
					<button class="link" onclick={reset}>Send another message</button>
				</div>
			{:else}
				<h2 class="form-title">Send a Message</h2>
				<form novalidate onsubmit={submit} oninput={clearError} onchange={clearError}>
					<div class="row">
						<div class="field" class:invalid={errors.name}>
							<label for="contact-name">Name</label>
							<input
								id="contact-name"
								autocomplete="name"
								bind:value={form.name}
								aria-invalid={!!errors.name}
								aria-describedby={errors.name ? 'err-name' : undefined}
							/>
							{#if errors.name}<p class="error" id="err-name">{errors.name}</p>{/if}
						</div>

						<div class="field" class:invalid={errors.email}>
							<label for="contact-email">Email</label>
							<input
								id="contact-email"
								type="email"
								autocomplete="email"
								bind:value={form.email}
								aria-invalid={!!errors.email}
								aria-describedby={errors.email ? 'err-email' : undefined}
							/>
							{#if errors.email}<p class="error" id="err-email">{errors.email}</p>{/if}
						</div>
					</div>

					<div class="row">
						<div class="field" class:invalid={errors.topic}>
							<label for="contact-topic">Topic</label>
							<select
								id="contact-topic"
								bind:value={form.topic}
								aria-invalid={!!errors.topic}
								aria-describedby={errors.topic ? 'err-topic' : undefined}
							>
								<option value="" disabled>Choose a topic</option>
								{#each topics as t (t)}
									<option value={t}>{t}</option>
								{/each}
							</select>
							{#if errors.topic}<p class="error" id="err-topic">{errors.topic}</p>{/if}
						</div>

						{#if needsOrder}
							<div class="field">
								<label for="contact-order">Order number <span class="optional">(optional)</span></label>
								<input id="contact-order" bind:value={form.order} placeholder="e.g. LH-10234" />
							</div>
						{/if}
					</div>

					<div class="field" class:invalid={errors.message}>
						<label for="contact-message">Message</label>
						<textarea
							id="contact-message"
							rows="6"
							bind:value={form.message}
							aria-invalid={!!errors.message}
							aria-describedby={errors.message ? 'err-message' : undefined}
						></textarea>
						{#if errors.message}<p class="error" id="err-message">{errors.message}</p>{/if}
					</div>

					{#if sendError}<p class="error" role="alert">{sendError}</p>{/if}

					<div class="submit">
						<Button type="submit" size="lg">{status === 'sending' ? 'Sending…' : 'Send Message'}</Button>
					</div>
				</form>
			{/if}
		</div>
	</section>

	<!-- FAQ -->
	<section class="faq" id="faq" aria-labelledby="faq-title">
		<SectionHeading
			id="faq-title"
			eyebrow="FAQ"
			title="Frequently Asked Questions"
			description="Quick answers to the questions we hear most."
		/>
		<div class="faq-list">
			{#each faqs as f, i (f.q)}
				<details open={i === 0}>
					<summary>{f.q}</summary>
					<p>{f.a}</p>
				</details>
			{/each}
		</div>
	</section>
</main>

<Footer />

<style>
	.contact {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
		gap: clamp(40px, 6vw, 96px);
		align-items: start;
		background: var(--paper);
		color: var(--text-dark);
		padding: var(--section-y) var(--section-x);
	}

	/* ---------- Info ---------- */

	.channels {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 32px 24px;
		margin: clamp(32px, 3.6vw, 48px) 0 0;
		padding: 0;
		list-style: none;
	}

	.channels li {
		padding-top: 18px;
		border-top: 1px solid #ece9e5;
	}

	.ch-label {
		margin: 0;
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.ch-value {
		display: inline-block;
		margin: 8px 0 0;
		font-family: var(--font-ui);
		font-size: 18px;
		font-weight: 500;
	}

	a.ch-value {
		transition: color 0.2s;
	}

	a.ch-value:hover {
		color: var(--accent);
	}

	.ch-note {
		margin: 4px 0 0;
		font-size: 15px;
		color: var(--text-muted);
	}

	/* ---------- Form ---------- */

	.form-card {
		padding: clamp(24px, 3.2vw, 48px);
		background: #f7f5f2;
	}

	.form-title {
		margin: 0 0 24px;
		font-family: var(--font-ui);
		font-size: 24px;
		font-weight: 500;
	}

	form {
		display: grid;
		gap: 20px;
	}

	.row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 20px;
	}

	.field {
		display: grid;
		gap: 8px;
		align-content: start;
	}

	label {
		font-family: var(--font-ui);
		font-size: 14px;
		font-weight: 500;
	}

	.optional {
		font-weight: 400;
		color: var(--text-muted);
	}

	input,
	select,
	textarea {
		width: 100%;
		padding: 14px 16px;
		border: 1px solid #dcd8d3;
		border-radius: 10px;
		background: var(--white);
		font-family: var(--font-ui);
		font-size: 16px;
		color: var(--text-dark);
		transition:
			border-color 0.2s,
			box-shadow 0.2s;
	}

	select {
		appearance: none;
		padding-right: 40px;
		background: var(--white)
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M3 4.5 6 7.5 9 4.5' fill='none' stroke='%230d0d0f' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")
			no-repeat right 16px center;
		cursor: pointer;
	}

	textarea {
		resize: vertical;
		min-height: 140px;
		line-height: 1.5;
	}

	input:focus,
	select:focus,
	textarea:focus {
		outline: none;
		border-color: var(--ink);
		box-shadow: 0 0 0 3px rgba(17, 16, 19, 0.08);
	}

	.invalid input,
	.invalid select,
	.invalid textarea {
		border-color: var(--accent);
	}

	.error {
		margin: 0;
		font-size: 14px;
		color: #c4432a;
	}

	.submit {
		margin-top: 4px;
	}

	/* ---------- Sent ---------- */

	.sent {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
		padding: clamp(32px, 5vw, 72px) 8px;
		text-align: center;
		animation: fade 0.4s var(--ease-out);
	}

	@keyframes fade {
		from {
			opacity: 0;
			transform: translateY(8px);
		}
	}

	.tick {
		display: grid;
		place-items: center;
		width: 64px;
		height: 64px;
		margin-bottom: 8px;
		border-radius: 50%;
		background: var(--ink);
		color: var(--lime);
	}

	.sent h2 {
		margin: 0;
		font-family: var(--font-ui);
		font-size: 26px;
		font-weight: 500;
	}

	.sent p {
		max-width: 380px;
		margin: 0;
		line-height: 1.5;
		color: var(--text-muted);
	}

	.link {
		margin-top: 12px;
		font-family: var(--font-ui);
		font-size: 15px;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	/* ---------- FAQ ---------- */

	.faq {
		scroll-margin-top: 68px;
		background: #f7f5f2;
		color: var(--text-dark);
		padding: var(--section-y) var(--section-x);
	}

	.faq-list {
		max-width: 820px;
		margin: clamp(40px, 4.4vw, 64px) auto 0;
		border-top: 1px solid #e4e0db;
	}

	details {
		border-bottom: 1px solid #e4e0db;
	}

	summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
		padding: 24px 0;
		font-family: var(--font-ui);
		font-size: clamp(17px, 1.3vw, 19px);
		font-weight: 500;
		cursor: pointer;
		list-style: none;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary::after {
		content: '+';
		flex: none;
		font-size: 24px;
		font-weight: 300;
		transition: transform 0.25s var(--ease-out);
	}

	details[open] summary::after {
		transform: rotate(45deg);
	}

	details p {
		max-width: 680px;
		margin: 0 0 24px;
		font-size: 17px;
		line-height: 1.55;
		color: var(--text-muted);
	}

	@media (prefers-reduced-motion: reduce) {
		.sent,
		summary::after {
			animation: none;
			transition: none;
		}
	}

	/* ---------- Responsive ---------- */

	@media (max-width: 960px) {
		.contact {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 560px) {
		.row,
		.channels {
			grid-template-columns: 1fr;
		}
	}
</style>
