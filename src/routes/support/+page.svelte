<script lang="ts">
	import { site } from '#lib/site.ts';
	import { shippingMethods, FREE_SHIPPING_THRESHOLD } from '#lib/pricing.ts';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import PageHero from '#lib/components/PageHero.svelte';
	import SectionHeading from '#lib/components/SectionHeading.svelte';
	import Button from '#lib/components/Button.svelte';

	const topics = [
		{ title: 'Shipping', text: 'Delivery times, costs and tracking.', href: '#shipping' },
		{ title: 'Returns', text: 'How to send something back.', href: '#returns' },
		{ title: 'Wig Care', text: 'Washing, styling and storage guides.', href: '/journal?topic=Care' },
		{ title: 'Payments', text: 'Accepted methods and instalments.', href: '/payment-methods' },
		{ title: 'Choosing a Texture', text: 'Compare textures side by side.', href: '/collections' },
		{ title: 'FAQ', text: 'Quick answers to common questions.', href: '/contact#faq' }
	];

	// Same rates checkout charges (src/lib/pricing.ts), so this table can't drift.
	const shipping = Object.values(shippingMethods).map((m) => {
		const base = m.price(0);
		const freeOver = m.price(FREE_SHIPPING_THRESHOLD) === 0 && base > 0;
		return { method: m.label, time: m.time, cost: `$${base}${freeOver ? ` · Free over $${FREE_SHIPPING_THRESHOLD}` : ''}` };
	});

	const returnSteps = [
		{ title: 'Start your return', text: `Message us within ${site.policies.returnDays} days of delivery with your order number.` },
		{ title: 'Pack it up', text: 'Return the item unworn, lace uncut, in its original packaging.' },
		{ title: 'Get your refund', text: 'We refund to your original payment method within 5–10 business days of receiving it.' }
	];
</script>

<svelte:head>
	<title>Help & Support — {site.name}</title>
	<meta name="description" content="Shipping, returns, wig care and payment help from {site.name}." />
</svelte:head>

<Header />

<main>
	<PageHero
		title="Help & Support"
		description="Everything you need to know about orders, delivery, returns and caring for your hair."
		crumbs={[{ label: 'Home', href: '/' }, { label: 'Support' }]}
	/>

	<section class="topics" aria-labelledby="topics-title">
		<SectionHeading id="topics-title" eyebrow="How Can We Help?" title="Browse Help Topics" />
		<ul class="topic-grid">
			{#each topics as t (t.title)}
				<li>
					<a href={t.href}>
						<span class="t-title">{t.title}</span>
						<span class="t-text">{t.text}</span>
						<span class="arrow" aria-hidden="true">→</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>

	<section class="block" id="shipping" aria-labelledby="shipping-title">
		<SectionHeading id="shipping-title" align="left" eyebrow="Delivery" title="Shipping" description="Orders ship from our studio within {site.policies.dispatchDays} business days with full tracking." descriptionWidth="520px" />
		<div class="table-wrap">
			<table>
				<thead>
					<tr><th scope="col">Method</th><th scope="col">Delivery time</th><th scope="col">Cost</th></tr>
				</thead>
				<tbody>
					{#each shipping as s (s.method)}
						<tr><th scope="row">{s.method}</th><td>{s.time}</td><td>{s.cost}</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section class="block alt" id="returns" aria-labelledby="returns-title">
		<SectionHeading id="returns-title" align="left" eyebrow="{site.policies.returnDays}-Day Returns" title="Returns & Exchanges" description="Changed your mind? Unworn pieces can be returned within {site.policies.returnDays} days for a full refund." descriptionWidth="520px" />
		<ol class="steps">
			{#each returnSteps as s, i (s.title)}
				<li>
					<span class="step-num" aria-hidden="true">{i + 1}</span>
					<h3>{s.title}</h3>
					<p>{s.text}</p>
				</li>
			{/each}
		</ol>
	</section>

	<section class="cta" aria-labelledby="cta-title">
		<h2 id="cta-title">Still need help?</h2>
		<p>Our team replies within one business day.</p>
		<Button href="/contact" size="lg">Contact Us</Button>
	</section>
</main>

<Footer />

<style>
	.topics,
	.block {
		background: var(--paper);
		color: var(--text-dark);
		padding: var(--section-y) var(--section-x);
	}

	.block {
		padding-top: 0;
		scroll-margin-top: 68px;
	}

	.block.alt {
		background: #f7f5f2;
		padding-top: var(--section-y);
	}

	.topic-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 12px;
		margin: clamp(40px, 4.8vw, 64px) 0 0;
		padding: 0;
		list-style: none;
	}

	.topic-grid a {
		position: relative;
		display: grid;
		gap: 6px;
		height: 100%;
		padding: 28px;
		border: 1px solid #ece9e5;
		transition:
			border-color 0.2s,
			background 0.2s;
	}

	.topic-grid a:hover {
		border-color: var(--ink);
		background: #faf9f7;
	}

	.t-title {
		font-family: var(--font-ui);
		font-size: 19px;
		font-weight: 500;
	}

	.t-text {
		font-size: 16px;
		color: var(--text-muted);
	}

	.arrow {
		position: absolute;
		top: 28px;
		right: 28px;
		transition: transform 0.25s var(--ease-out);
	}

	.topic-grid a:hover .arrow {
		transform: translateX(4px);
	}

	.table-wrap {
		margin-top: 36px;
		overflow-x: auto;
	}

	table {
		width: 100%;
		max-width: 900px;
		border-collapse: collapse;
		font-family: var(--font-ui);
		font-size: 16px;
	}

	thead th {
		padding: 0 16px 14px 0;
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		text-align: left;
		color: var(--text-muted);
	}

	tbody tr {
		border-top: 1px solid #e4e0db;
	}

	tbody th,
	td {
		padding: 18px 16px 18px 0;
		text-align: left;
		white-space: nowrap;
	}

	tbody th {
		font-weight: 500;
	}

	td {
		color: var(--text-muted);
	}

	.steps {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: clamp(24px, 3vw, 48px);
		margin: 40px 0 0;
		padding: 0;
		list-style: none;
	}

	.step-num {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: var(--ink);
		color: var(--lime);
		font-family: var(--font-ui);
		font-weight: 500;
	}

	.steps h3 {
		margin: 18px 0 0;
		font-family: var(--font-ui);
		font-size: 19px;
		font-weight: 500;
	}

	.steps p {
		margin: 8px 0 0;
		font-size: 17px;
		line-height: 1.5;
		color: var(--text-muted);
	}

	.cta {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
		padding: var(--section-y) var(--section-x);
		background: var(--ink);
		text-align: center;
	}

	.cta h2 {
		margin: 0;
		font-family: var(--font-ui);
		font-size: clamp(28px, 2.8vw, 40px);
		font-weight: 500;
		letter-spacing: -0.02em;
	}

	.cta p {
		margin: 0 0 16px;
		font-size: 18px;
		font-weight: 300;
		color: rgba(255, 255, 255, 0.75);
	}

	@media (max-width: 900px) {
		.topic-grid {
			grid-template-columns: repeat(2, 1fr);
		}

		.steps {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 560px) {
		.topic-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
