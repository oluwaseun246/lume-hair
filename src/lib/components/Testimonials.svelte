<script lang="ts">
	import { site } from '#lib/site.ts';
	import SectionHeading from './SectionHeading.svelte';
	import sarahAvatar from '#lib/assets/sarah_avatar.webp';
	import michelleAvatar from '#lib/assets/michelle_avatar.webp';
	import danielleAvatar from '#lib/assets/danielle_avatar.webp';
	import jessicaImg from '#lib/assets/jessica_img.webp';
	import naomiImg from '#lib/assets/naomi_img.webp';
	import oliviaImg from '#lib/assets/olivia_img.webp';

	type Quote = {
		kind: 'quote';
		quote: string;
		name: string;
		city: string;
		avatar: string;
		dark?: boolean;
	};

	type Video = {
		kind: 'video';
		name: string;
		city: string;
		image: string;
		/** Image ratio (width / height) from the asset. */
		ratio: string;
		/** Optional video file; the play button plays it inline when present. */
		video?: string;
	};

	type Item = Quote | Video;

	// Three columns, top to bottom, as laid out in the design.
	const columns: Item[][] = [
		[
			{
				kind: 'quote',
				quote: "I've never received so many compliments on my hair. It looks incredibly natural, soft, and feels just like my own.",
				name: 'Sarah M.',
				city: 'London',
				avatar: sarahAvatar
			},
			{ kind: 'video', name: 'Naomi K.', city: 'Toronto', image: naomiImg, ratio: '462 / 513' }
		],
		[
			{ kind: 'video', name: 'Jessica A.', city: 'Atlanta', image: jessicaImg, ratio: '462 / 513' },
			{
				kind: 'quote',
				quote: "I've purchased three wigs from Lumé Hair, and each one has been flawless. The texture, lace, and quality are exceptional.",
				name: 'Danielle R.',
				city: 'New York',
				avatar: danielleAvatar,
				dark: true
			}
		],
		[
			{
				kind: 'quote',
				quote: 'The quality exceeded my expectations. The hair is silky, full, and holds its style beautifully all day.',
				name: 'Michelle T.',
				city: 'Houston',
				avatar: michelleAvatar
			},
			{ kind: 'video', name: 'Olivia B.', city: 'Chicago', image: oliviaImg, ratio: '462 / 497' }
		]
	];

	let playing = $state<string | null>(null);
</script>

<section class="testimonials" id="testimonials" aria-labelledby="testimonials-title">
	<SectionHeading
		id="testimonials-title"
		eyebrow="Testimonials"
		title="What Our Customers Are Saying"
		description="See why thousands of women trust {site.name} for premium wigs, natural beauty, and lasting confidence."
		descriptionWidth="540px"
	/>

	<div class="grid">
		{#each columns as column, i (i)}
			<div class="col">
				{#each column as item (item.name)}
					{#if item.kind === 'quote'}
						<figure class="card quote" class:dark={item.dark}>
							<blockquote>“{item.quote}”</blockquote>
							<figcaption class="author">
								<img src={item.avatar} alt="" width="52" height="52" loading="lazy" />
								<span>
									<strong>{item.name}</strong>
									<span class="city">{item.city}</span>
								</span>
							</figcaption>
						</figure>
					{:else}
						<figure class="card video" style:aspect-ratio={item.ratio}>
							{#if playing === item.name && item.video}
								<!-- svelte-ignore a11y_media_has_caption -->
								<video src={item.video} controls autoplay playsinline></video>
							{:else}
								<img src={item.image} alt="{item.name}, {item.city}" loading="lazy" decoding="async" />
								<figcaption class="overlay">
									<span>
										<strong>{item.name}</strong>
										<span class="city">{item.city}</span>
									</span>
									<button
										class="play"
										aria-label="Play {item.name}'s video testimonial"
										onclick={() => (playing = item.name)}
									>
										<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
											<path d="M5 3.2v11.6a.8.8 0 0 0 1.2.7l9.3-5.8a.8.8 0 0 0 0-1.4L6.2 2.5A.8.8 0 0 0 5 3.2Z" fill="currentColor" />
										</svg>
									</button>
								</figcaption>
							{/if}
						</figure>
					{/if}
				{/each}
			</div>
		{/each}
	</div>
</section>

<style>
	.testimonials {
		background: var(--paper);
		padding: var(--section-y) var(--section-x);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 12px;
		margin-top: clamp(40px, 4.8vw, 72px);
	}

	.col {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.card {
		position: relative;
		margin: 0;
		border-radius: 10px;
		overflow: hidden;
	}

	/* ---------- Quote card ---------- */

	.quote {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 40px;
		min-height: 300px;
		padding: clamp(28px, 2.8vw, 42px) clamp(24px, 2.4vw, 34px) clamp(28px, 2.6vw, 36px);
		background: #f7f8fa;
		color: var(--text-muted);
	}

	.quote.dark {
		background: #121212;
		color: #e6e6e6;
	}

	blockquote {
		max-width: 340px;
		margin: 0;
		font-family: var(--font);
		font-size: clamp(18px, 1.45vw, 22px);
		font-weight: 400;
		line-height: 1.55;
	}

	.author {
		display: flex;
		align-items: center;
		gap: 14px;
	}

	.author img {
		width: 52px;
		height: 52px;
		border-radius: 50%;
		flex-shrink: 0;
	}

	.author strong,
	.overlay strong {
		display: block;
		font-family: var(--font);
		font-size: 19px;
		font-weight: 600;
		color: var(--text-dark);
	}

	.dark .author strong {
		color: var(--white);
	}

	.city {
		display: block;
		margin-top: 2px;
		font-family: var(--font);
		font-size: 16px;
		font-weight: 400;
	}

	/* ---------- Video card ---------- */

	.video {
		background: #1a1a1a;
	}

	.video img,
	.video video {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.6s var(--ease-out);
	}

	.video:hover img {
		transform: scale(1.03);
	}

	.overlay {
		position: absolute;
		inset: auto 0 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 0 clamp(16px, 1.6vw, 26px) clamp(20px, 2vw, 32px);
		color: var(--white);
	}

	.overlay strong {
		color: var(--white);
	}

	.overlay .city {
		color: #f0a93b;
	}

	.play {
		display: grid;
		place-items: center;
		width: 52px;
		height: 52px;
		padding-left: 3px;
		border-radius: 50%;
		background: var(--white);
		color: var(--ink);
		flex-shrink: 0;
		transition: transform 0.25s var(--ease-out);
	}

	.play:hover {
		transform: scale(1.08);
	}

	/* ---------- Responsive ---------- */

	@media (max-width: 1024px) {
		.grid {
			grid-template-columns: repeat(2, 1fr);
		}

		/* Flatten columns so cards pair up: quote + photo per row. */
		.col {
			display: contents;
		}
	}

	@media (max-width: 640px) {
		.grid {
			grid-template-columns: 1fr;
		}

		.quote {
			min-height: 0;
		}
	}
</style>
