<script lang="ts">
	import SectionHeading from './SectionHeading.svelte';
	import StatCounter from './StatCounter.svelte';
	import { site } from '#lib/site.ts';

	const about = site.home.about;
	const stats = about.stats.filter((s) => s.label).map((s) => ({ ...s, value: Number(s.value) || 0 }));
</script>

<section class="about" id="about" aria-labelledby="about-title">
	<div class="intro">
		<SectionHeading
			id="about-title"
			align="left"
			size="lg"
			eyebrow={about.eyebrow}
			title={about.title}
			description={about.description}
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
