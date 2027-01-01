<script lang="ts">
	import { site } from '#lib/site.ts';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import ProductGridSection from '#lib/components/ProductGridSection.svelte';
	import WishlistButton from '#lib/components/WishlistButton.svelte';
	import { cart } from '#lib/cart.svelte.ts';
	import { ui } from '#lib/ui.svelte.ts';
	import type { CategoryId } from '#lib/data/catalog.ts';
	import { optionsFor, FREE_SHIPPING_THRESHOLD } from '#lib/pricing.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const p = $derived(data.product);

	const copy: Record<CategoryId, { intro: string; specs: [string, string][] }> = {
		wigs: {
			intro: 'A ready-to-wear human hair wig with a pre-plucked HD lace hairline that melts into every skin tone. Adjustable straps and a breathable cap keep it secure and comfortable all day.',
			specs: [['Hair', '100% virgin human hair'], ['Lace', 'HD 13x4 lace front'], ['Cap', 'Medium, adjustable straps'], ['Colour', 'Natural, can be dyed']]
		},
		bundles: {
			intro: 'Soft, double-wefted bundles cut from a single donor for consistent texture and minimal shedding. Sew in, quick weave or build your own unit.',
			specs: [['Hair', '100% virgin human hair'], ['Weft', 'Double machine weft'], ['Weight', '100g per bundle'], ['Colour', 'Natural, can be dyed']]
		},
		closures: {
			intro: 'A pre-plucked HD lace piece with bleached knots for a natural parting space. Pair it with matching bundles for a seamless install.',
			specs: [['Hair', '100% virgin human hair'], ['Lace', 'HD Swiss lace'], ['Parting', 'Free part'], ['Knots', 'Pre-bleached']]
		},
		'hair-care': {
			intro: 'Salon-quality care formulated for human hair wigs and natural hair alike. Gentle, sulfate-free and safe for coloured hair.',
			specs: [['Suitable for', 'Wigs, bundles and natural hair'], ['Free from', 'Sulfates, parabens'], ['Size', '100 ml'], ['Made in', 'USA']]
		}
	};

	const groups = $derived(optionsFor[p.category]);
	const details = $derived(copy[p.category]);

	// Selected choice index per option group; reset when navigating to another product.
	let selected = $state<number[]>([]);
	let qty = $state(1);
	let activeImage = $state(0);
	$effect.pre(() => {
		void p.id;
		selected = groups.map(() => 0);
		qty = 1;
		activeImage = 0;
	});
	const images = $derived(p.images?.length ? p.images : [p.image]);

	const unitPrice = $derived(
		p.price + groups.reduce((sum, g, i) => sum + (g.choices[selected[i] ?? 0]?.extra ?? 0), 0)
	);
	const unitCompare = $derived(p.compareAt ? p.compareAt + (unitPrice - p.price) : null);

	const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

	// ---------- Add to cart ----------

	let added = $state(false);
	let addedTimer: ReturnType<typeof setTimeout>;

	function addToCart() {
		cart.add({
			id: p.id,
			name: p.name,
			image: p.image,
			price: unitPrice,
			options: Object.fromEntries(groups.map((g, i) => [g.name, g.choices[selected[i]].label])),
			qty
		});
		added = true;
		clearTimeout(addedTimer);
		addedTimer = setTimeout(() => (added = false), 2200);
		ui.openCart();
	}
</script>

<svelte:head>
	<title>{p.name} — {site.name}</title>
	<meta name="description" content={details.intro} />
</svelte:head>

<Header solid />

<main>
	<section class="pdp">
		<!-- Gallery -->
		<div class="gallery">
			<div class="main-image">
				{#if p.badge}
					<span class="badge" class:sale={p.badge === 'Sale'}>{p.badge}</span>
				{/if}
				{#if !p.inStock}
					<span class="badge sold-out">Sold out</span>
				{/if}
				<img src={images[activeImage] ?? p.image} alt={p.name} width="351" height="436" />
			</div>
			{#if images.length > 1}
				<div class="thumbs" role="group" aria-label="Product photos">
					{#each images as src, i (src + i)}
						<button class:active={i === activeImage} aria-label="Photo {i + 1} of {images.length}" aria-pressed={i === activeImage} onclick={() => (activeImage = i)}>
							<img {src} alt="" width="72" height="90" loading="lazy" />
						</button>
					{/each}
				</div>
			{/if}
		</div>

		<!-- Info -->
		<div class="info">
			<nav aria-label="Breadcrumb">
				<ol class="crumbs">
					<li><a href="/">Home</a></li>
					<li><a href="/shop">Shop</a></li>
					<li><a href="/shop?category={data.category.id}">{data.category.label}</a></li>
				</ol>
			</nav>

			<h1>{p.name}</h1>

			<p class="price">
				{#if unitCompare}<span class="sr-only">Sale price</span>{/if}
				{currency.format(unitPrice)}
				{#if unitCompare}
					<s class="was"><span class="sr-only">Was </span>{currency.format(unitCompare)}</s>
					<span class="save">Save {currency.format(unitCompare - unitPrice)}</span>
				{/if}
			</p>

			<p class="intro">{p.description || details.intro}</p>

			{#if data.texture}
				<p class="meta">
					Texture: <a href="/collections/{data.texture.id}">{data.texture.label}</a>
				</p>
			{/if}

			{#each groups as group, gi (group.name)}
				<fieldset class="option-group">
					<legend>
						{group.name}
						<span class="chosen">{group.choices[selected[gi] ?? 0].label}</span>
					</legend>
					<div class="choices">
						{#each group.choices as choice, ci (choice.label)}
							<label class="choice">
								<input
									type="radio"
									name="opt-{group.name}"
									value={ci}
									checked={selected[gi] === ci}
									onchange={() => (selected[gi] = ci)}
								/>
								<span>{choice.label}</span>
							</label>
						{/each}
					</div>
				</fieldset>
			{/each}

			<div class="buy">
				<div class="qty" role="group" aria-label="Quantity">
					<button aria-label="Decrease quantity" disabled={qty <= 1} onclick={() => (qty = Math.max(1, qty - 1))}>−</button>
					<output aria-live="polite">{qty}</output>
					<button aria-label="Increase quantity" disabled={qty >= 10} onclick={() => (qty = Math.min(10, qty + 1))}>+</button>
				</div>

				<button class="add" class:added onclick={addToCart} disabled={!p.inStock}>
					{#if !p.inStock}
						Sold out
					{:else if added}
						<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
							<path d="M4 9.5l3.2 3L14 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
						Added to cart
					{:else}
						Add to cart — {currency.format(unitPrice * qty)}
					{/if}
				</button>

				<WishlistButton id={p.id} name={p.name} variant="outline" />
			</div>
			<p class="sr-only" aria-live="polite">{added ? `${p.name} added to cart` : ''}</p>

			<ul class="perks">
				<li>Free shipping on orders over ${FREE_SHIPPING_THRESHOLD}</li>
				<li>{site.policies.returnDays}-day returns on unworn pieces</li>
				{#if p.category === 'hair-care'}
					<li>Sulfate-free, safe for coloured hair</li>
				{:else}
					<li>100% human hair, ethically sourced</li>
				{/if}
			</ul>

			<div class="accordion">
				<details open>
					<summary>Details</summary>
					<dl class="specs">
						{#each details.specs as [term, value] (term)}
							<div><dt>{term}</dt><dd>{value}</dd></div>
						{/each}
						{#if data.texture}
							<div><dt>Texture</dt><dd>{data.texture.label}</dd></div>
						{/if}
					</dl>
				</details>

				{#if data.collection}
					<details>
						<summary>Care</summary>
						<ol class="care">
							{#each data.collection.care as tip, i (i)}
								<li>{tip}</li>
							{/each}
						</ol>
					</details>
				{/if}

				<details>
					<summary>Shipping & Returns</summary>
					<p>
						Orders ship within {site.policies.dispatchDays} business days with tracked delivery. Free standard shipping on
						orders over ${FREE_SHIPPING_THRESHOLD}. Unworn pieces with the lace uncut can be returned within {site.policies.returnDays} days for
						a full refund.
					</p>
				</details>
			</div>
		</div>
	</section>

	{#if data.related.length}
		<ProductGridSection
			id="related"
			eyebrow="Complete the Look"
			title="You May Also Like"
			items={data.related.map((r) => ({ ...r, href: `/shop/${r.id}` }))}
		/>
	{/if}
</main>

<Footer />

<style>
	.thumbs {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 12px;
	}

	.thumbs button {
		width: 72px;
		height: 90px;
		padding: 0;
		overflow: hidden;
		border: 2px solid transparent;
		border-radius: 10px;
		opacity: 0.7;
		transition:
			opacity 0.2s,
			border-color 0.2s;
	}

	.thumbs button:hover,
	.thumbs button.active {
		opacity: 1;
	}

	.thumbs button.active {
		border-color: var(--ink);
	}

	.thumbs img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.badge.sold-out {
		left: auto;
		right: 16px;
		background: var(--ink);
		color: var(--white);
	}

	.add:disabled {
		cursor: not-allowed;
		opacity: 0.55;
	}

	.pdp {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		gap: clamp(32px, 5vw, 88px);
		background: var(--paper);
		color: var(--text-dark);
		/* Clear the fixed solid header. */
		padding: calc(68px + clamp(28px, 3.4vw, 48px)) var(--section-x) var(--section-y);
	}

	/* ---------- Gallery ---------- */

	.gallery {
		position: sticky;
		top: 96px;
		align-self: start;
	}

	.main-image {
		position: relative;
		aspect-ratio: 351 / 436;
		overflow: hidden;
		background: #eeeae8;
	}

	.main-image img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.badge {
		position: absolute;
		top: 16px;
		left: 16px;
		z-index: 1;
		padding: 6px 12px;
		border-radius: 999px;
		background: var(--white);
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 500;
	}

	.badge.sale {
		background: var(--accent);
		color: var(--white);
	}

	/* ---------- Info ---------- */

	.info {
		max-width: 560px;
		padding-top: 8px;
	}

	.crumbs {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 0 0 20px;
		padding: 0;
		list-style: none;
		font-size: 15px;
		font-weight: 300;
		color: var(--text-muted);
	}

	.crumbs li + li::before {
		content: '/';
		margin-right: 8px;
		opacity: 0.5;
	}

	.crumbs a:hover {
		color: var(--accent);
	}

	h1 {
		margin: 0;
		font-family: var(--font-ui);
		font-size: clamp(30px, 2.8vw, 42px);
		font-weight: 500;
		line-height: 1.12;
		letter-spacing: -0.02em;
	}

	.price {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 4px 12px;
		margin: 16px 0 0;
		font-family: var(--font-ui);
		font-size: clamp(22px, 1.8vw, 26px);
		font-weight: 600;
		color: var(--accent);
	}

	.was {
		font-size: 18px;
		font-weight: 400;
		color: var(--text-muted);
	}

	.save {
		padding: 3px 10px;
		border-radius: 999px;
		background: #fbe7e1;
		font-size: 13px;
		font-weight: 500;
	}

	.intro {
		margin: 20px 0 0;
		font-size: 17px;
		line-height: 1.55;
		color: var(--text-muted);
	}

	.meta {
		margin: 12px 0 0;
		font-family: var(--font-ui);
		font-size: 15px;
	}

	.meta a {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	/* ---------- Options ---------- */

	.option-group {
		margin: 28px 0 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}

	legend {
		margin-bottom: 12px;
		padding: 0;
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.chosen {
		margin-left: 6px;
		font-weight: 500;
		letter-spacing: 0;
		text-transform: none;
		color: var(--text-dark);
	}

	.choices {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.choice {
		position: relative;
		cursor: pointer;
	}

	.choice input {
		position: absolute;
		opacity: 0;
		inset: 0;
		margin: 0;
	}

	.choice span {
		display: block;
		min-width: 60px;
		padding: 10px 16px;
		border: 1px solid #dcd8d3;
		border-radius: 999px;
		font-family: var(--font-ui);
		font-size: 15px;
		text-align: center;
		transition:
			background 0.15s,
			border-color 0.15s,
			color 0.15s;
	}

	.choice:hover span {
		border-color: var(--text-dark);
	}

	.choice input:checked + span {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--lime);
	}

	.choice input:focus-visible + span {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}

	/* ---------- Buy row ---------- */

	.buy {
		display: flex;
		gap: 10px;
		margin-top: 32px;
	}

	.qty {
		display: flex;
		align-items: center;
		border: 1px solid #dcd8d3;
		border-radius: 999px;
	}

	.qty button {
		width: 44px;
		height: 52px;
		font-size: 20px;
		color: var(--text-dark);
	}

	.qty button:disabled {
		opacity: 0.3;
		cursor: default;
	}

	.qty output {
		min-width: 24px;
		font-family: var(--font-ui);
		text-align: center;
	}

	.add {
		flex: 1;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		height: 54px;
		padding: 0 24px;
		border-radius: 999px;
		background: var(--lime);
		color: var(--ink);
		font-size: 17px;
		transition:
			background 0.2s,
			transform 0.2s var(--ease-out);
	}

	.add:hover {
		background: var(--lime-hover);
	}

	.add:active {
		transform: scale(0.98);
	}

	.add.added {
		background: var(--ink);
		color: var(--lime);
	}

	.perks {
		display: grid;
		gap: 8px;
		margin: 24px 0 0;
		padding: 0;
		list-style: none;
		font-size: 15px;
		color: var(--text-muted);
	}

	.perks li {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.perks li::before {
		content: '';
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--accent);
	}

	/* ---------- Accordion ---------- */

	.accordion {
		margin-top: 36px;
		border-top: 1px solid #ece9e5;
	}

	details {
		border-bottom: 1px solid #ece9e5;
	}

	summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 20px 0;
		font-family: var(--font-ui);
		font-size: 17px;
		font-weight: 500;
		cursor: pointer;
		list-style: none;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary::after {
		content: '+';
		font-size: 22px;
		font-weight: 300;
		transition: transform 0.25s var(--ease-out);
	}

	details[open] summary::after {
		transform: rotate(45deg);
	}

	details p,
	.care {
		margin: 0 0 20px;
		font-size: 16px;
		line-height: 1.55;
		color: var(--text-muted);
	}

	.care {
		display: grid;
		gap: 6px;
		padding-left: 20px;
	}

	.specs {
		display: grid;
		margin: 0 0 20px;
		font-family: var(--font-ui);
		font-size: 15px;
	}

	.specs div {
		display: grid;
		grid-template-columns: 140px 1fr;
		gap: 16px;
		padding: 10px 0;
	}

	.specs div + div {
		border-top: 1px dashed #ece9e5;
	}

	.specs dt {
		color: var(--text-muted);
	}

	.specs dd {
		margin: 0;
	}

	@media (prefers-reduced-motion: reduce) {
		.add,
		summary::after {
			transition: none;
		}
	}

	/* ---------- Responsive ---------- */

	@media (max-width: 900px) {
		.pdp {
			grid-template-columns: 1fr;
		}

		.gallery {
			position: static;
		}

		.main-image {
			aspect-ratio: 4 / 5;
		}

		.info {
			max-width: none;
		}
	}

	@media (max-width: 420px) {
		.add {
			font-size: 15px;
			padding: 0 16px;
		}
	}
</style>
