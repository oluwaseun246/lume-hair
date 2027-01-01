<script lang="ts">
	import { site } from '#lib/site.ts';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import PageHero from '#lib/components/PageHero.svelte';
	import SectionHeading from '#lib/components/SectionHeading.svelte';
	import AboutSection from '#lib/components/AboutSection.svelte';
	import Testimonials from '#lib/components/Testimonials.svelte';
	import ImageBanner from '#lib/components/ImageBanner.svelte';
	import naturalBeautyBg from '#lib/assets/natural_beauty_bg.webp';
	import premiumWigBg from '#lib/assets/premium_wig_bg.webp';
	import gluelessImg from '#lib/assets/glueless_mg.webp';

	// Placeholder copy: replace with the brand's own story and process.
	const values = [
		{ title: 'Ethically Sourced', text: 'Every bundle is traceable to a single donor and fairly paid for. No synthetic blends, ever.' },
		{ title: 'Crafted by Hand', text: 'Lace is hand-ventilated and every hairline pre-plucked by our stylists for a natural part.' },
		{ title: 'Made for Every Texture', text: 'From bone straight to 4B coils, we match real hair patterns, not trends.' },
		{ title: 'Care That Lasts', text: 'Pieces built to be worn, washed and restyled for a year or more with the right care.' }
	];

	const steps = [
		{ title: 'Sourcing', text: 'Raw hair is selected for cuticle alignment, strength and natural shine.' },
		{ title: 'Crafting', text: 'Hair is wefted or ventilated onto HD lace and shaped into its final texture.' },
		{ title: 'Quality check', text: 'Each unit is washed, styled and inspected strand by strand before it ships.' },
		{ title: 'To your door', text: 'Packed with care instructions and delivered discreetly, ready to wear.' }
	];
</script>

<svelte:head>
	<title>About Us — {site.name}</title>
	<meta
		name="description"
		content="{site.name} crafts premium, ethically sourced human hair wigs for natural beauty, comfort and confidence."
	/>
</svelte:head>

<Header />

<main>
	<PageHero
		title="About {site.shortName}"
		description="Luxury human hair, crafted with care for every texture, every occasion and every version of you."
		image={naturalBeautyBg}
		position="center 12%"
		crumbs={[{ label: 'Home', href: '/' }, { label: 'About' }]}
	/>

	<!-- Story + stats (shared with the home page) -->
	<AboutSection />

	<!-- Values -->
	<section class="values" aria-labelledby="values-title">
		<div class="values-head">
			<p class="eyebrow">What We Stand For</p>
			<h2 id="values-title">Beauty Without Compromise</h2>
		</div>
		<ol class="values-grid">
			{#each values as v, i (v.title)}
				<li>
					<span class="num">{String(i + 1).padStart(2, '0')}</span>
					<h3>{v.title}</h3>
					<p>{v.text}</p>
				</li>
			{/each}
		</ol>
	</section>

	<!-- Process -->
	<section class="process" aria-labelledby="process-title">
		<div class="process-media">
			<img src={gluelessImg} alt="A finished Lumé body wave wig" loading="lazy" decoding="async" />
		</div>
		<div class="process-copy">
			<SectionHeading
				id="process-title"
				align="left"
				size="lg"
				eyebrow="How It's Made"
				title="From Strand to Crown"
				description="Every Lumé piece passes through the hands of our stylists before it reaches yours."
			/>
			<ol class="steps">
				{#each steps as s, i (s.title)}
					<li>
						<span class="step-num" aria-hidden="true">{i + 1}</span>
						<div>
							<h3>{s.title}</h3>
							<p>{s.text}</p>
						</div>
					</li>
				{/each}
			</ol>
		</div>
	</section>

	<Testimonials />

	<ImageBanner
		id="about-cta"
		image={premiumWigBg}
		fallbackColor="#d9e1e4"
		title="Ready to Find Your Look?"
		description="Explore premium wigs, bundles and care, crafted for confidence."
		ctaLabel="Shop Now"
		ctaHref="/shop"
	/>
</main>

<Footer />

<style>
	/* ---------- Values (dark) ---------- */

	.values {
		background: var(--ink);
		padding: var(--section-y) var(--section-x);
	}

	.values-head {
		display: flex;
		flex-direction: column;
		gap: 14px;
		max-width: 640px;
	}

	.eyebrow {
		display: inline-flex;
		align-items: center;
		gap: 12px;
		margin: 0;
		font-size: clamp(16px, 1.3vw, 20px);
		font-weight: 300;
		color: rgba(255, 255, 255, 0.7);
	}

	.eyebrow::before {
		content: '';
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--lime);
	}

	.values-head h2 {
		margin: 0;
		font-family: var(--font-ui);
		font-size: clamp(32px, 3.2vw, 48px);
		font-weight: 500;
		line-height: 1.15;
		letter-spacing: -0.02em;
	}

	.values-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: clamp(24px, 3vw, 48px);
		margin: clamp(40px, 4.8vw, 72px) 0 0;
		padding: 0;
		list-style: none;
	}

	.values-grid li {
		padding-top: 24px;
		border-top: 1px solid rgba(255, 255, 255, 0.16);
	}

	.num {
		font-family: var(--font-ui);
		font-size: 14px;
		font-weight: 600;
		color: var(--lime);
	}

	.values-grid h3 {
		margin: 16px 0 0;
		font-family: var(--font-ui);
		font-size: 20px;
		font-weight: 500;
	}

	.values-grid p {
		margin: 10px 0 0;
		font-size: 17px;
		font-weight: 300;
		line-height: 1.5;
		color: rgba(255, 255, 255, 0.72);
	}

	/* ---------- Process ---------- */

	.process {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: clamp(40px, 6vw, 96px);
		align-items: center;
		background: #f7f5f2;
		color: var(--text-dark);
		padding: var(--section-y) var(--section-x);
	}

	.process-media {
		aspect-ratio: 4 / 5;
		overflow: hidden;
		background: #e6e1dc;
	}

	.process-media img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.steps {
		display: grid;
		gap: 0;
		margin: clamp(28px, 3vw, 40px) 0 0;
		padding: 0;
		list-style: none;
	}

	.steps li {
		position: relative;
		display: flex;
		gap: 20px;
		padding-bottom: 28px;
	}

	/* Connecting line between step markers. */
	.steps li:not(:last-child)::before {
		content: '';
		position: absolute;
		top: 40px;
		bottom: 4px;
		left: 19px;
		width: 1px;
		background: #d6d1cb;
	}

	.step-num {
		flex: none;
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		border-radius: 50%;
		background: var(--ink);
		color: var(--lime);
		font-family: var(--font-ui);
		font-size: 15px;
		font-weight: 500;
	}

	.steps h3 {
		margin: 8px 0 0;
		font-family: var(--font-ui);
		font-size: 18px;
		font-weight: 500;
	}

	.steps p {
		margin: 6px 0 0;
		font-size: 17px;
		line-height: 1.5;
		color: var(--text-muted);
	}

	/* ---------- Responsive ---------- */

	@media (max-width: 1000px) {
		.values-grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (max-width: 900px) {
		.process {
			grid-template-columns: 1fr;
		}

		.process-media {
			aspect-ratio: 4 / 3;
		}
	}

	@media (max-width: 560px) {
		.values-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
