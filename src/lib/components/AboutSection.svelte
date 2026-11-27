<script lang="ts">
	import SectionHeading from './SectionHeading.svelte';
	import StatCounter from './StatCounter.svelte';

	const stats = [
		{ value: 12, suffix: '+', label: 'Years of Excellence' },
		{ value: 10, suffix: 'K+', label: 'Happy Customers' },
		{ value: 100, suffix: '%', label: 'Premium Human Hair' },
		{ value: 50, suffix: 'K+', label: 'Luxury Wigs Sold' }
	];
</script>

<section class="about" id="about" aria-labelledby="about-title">
	<div class="intro">
		<SectionHeading
			id="about-title"
			align="left"
			size="lg"
			eyebrow="About Us"
			title="Elevating Beauty One Strand at a Time"
			description="For years, we've been dedicated to providing premium human hair wigs that blend luxury, comfort, and confidence. Every piece is carefully selected to deliver a natural look, exceptional quality, and timeless beauty."
		/>
	</div>

	<dl class="stats">
		{#each stats as stat (stat.label)}
			<StatCounter {...stat} />
		{/each}
	</dl>
</section>

<style>
	.about {
		display: grid;
		grid-template-columns: minmax(0, 620px) auto;
		justify-content: space-between;
		align-items: center;
		gap: 48px;
		background: var(--paper);
		padding: var(--section-y) clamp(16px, 6.6vw, 100px);
	}

	.stats {
		display: grid;
		grid-template-columns: repeat(2, minmax(160px, 1fr));
		column-gap: clamp(32px, 7vw, 110px);
		row-gap: clamp(40px, 5vw, 76px);
		margin: 0;
		padding-right: clamp(0px, 3vw, 60px);
	}

	@media (max-width: 960px) {
		.about {
			grid-template-columns: 1fr;
			gap: 56px;
		}

		.stats {
			padding: 0;
			column-gap: 24px;
		}
	}
</style>
