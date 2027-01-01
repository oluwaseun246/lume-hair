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
		content="Premium human hair wigs with natural movement, flawless texture, and effortless styling for every occasion."
	/>
</svelte:head>

<Header />

<main>
	<Hero />
	<FeaturedCollection />
	<ImageBanner
		id="premium"
		image={premiumWigBg}
		fallbackColor="#d9e1e4"
		title="Experience Premium Wigs Like Never Before"
		description="Everything you need from luxury wigs, designed for comfort, confidence, natural beauty, and effortless styling."
		ctaLabel="Shop Now"
		ctaHref="/shop"
	/>
	<AboutSection />
	<ShopByCollection />
	<ImageBanner
		id="natural-beauty"
		image={naturalBeautyBg}
		fallbackColor="#d6a888"
		position="center 30%"
		mobilePosition="50% 20%"
		title="Embrace Your Natural Beauty With Lumé"
		description="Experience premium textured wigs crafted for volume, comfort, and confidence that lasts every day."
		ctaLabel="Shop Collection"
		ctaHref="/collections"
	/>
	<HairCareSection />
	<Testimonials />
</main>

<Footer />
