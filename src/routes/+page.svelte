<script lang="ts">
	import { site } from '#lib/site.ts';
	import Header from '#lib/components/Header.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import FeaturedCollection from '#lib/components/FeaturedCollection.svelte';
	import ImageBanner from '#lib/components/ImageBanner.svelte';
	import AboutSection from '#lib/components/AboutSection.svelte';
	import ShopByCollection from '#lib/components/ShopByCollection.svelte';
	import HairCareSection from '#lib/components/HairCareSection.svelte';
	import Testimonials from '#lib/components/Testimonials.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import premiumWigBg from '#lib/assets/premium_wig_bg.webp';
	import naturalBeautyBg from '#lib/assets/natural_beauty_bg.webp';
</script>

<svelte:head>
	<title>{site.name} — {site.tagline}</title>
	<meta
		name="description"
		content={site.description}
	/>
</svelte:head>

<Header />

<main>
	<Hero />
	<FeaturedCollection />
	<ImageBanner
		id="premium"
		image={site.home.banner1.image || premiumWigBg}
		fallbackColor="#d9e1e4"
		title={site.home.banner1.title}
		description={site.home.banner1.description}
		ctaLabel={site.home.banner1.buttonLabel}
		ctaHref={site.home.banner1.buttonLink}
	/>
	<AboutSection />
	<ShopByCollection />
	<ImageBanner
		id="natural-beauty"
		image={site.home.banner2.image || naturalBeautyBg}
		fallbackColor="#d6a888"
		position="center 30%"
		mobilePosition="50% 20%"
		title={site.home.banner2.title}
		description={site.home.banner2.description}
		ctaLabel={site.home.banner2.buttonLabel}
		ctaHref={site.home.banner2.buttonLink}
	/>
	<HairCareSection />
	<Testimonials />
</main>

<Footer />
