<!-- Homepage text and photos, saved with the store settings (site.home). -->
<script lang="ts">
	import { admin, type AdminProduct } from '#lib/admin.svelte.ts';
	import { mergeSettings, siteDefaults, applySettings, type SiteSettings } from '#lib/site.ts';
	import { categories, collections } from '#lib/data/catalog.ts';
	import ProductPicker from './ProductPicker.svelte';
	import heroBg from '#lib/assets/hero_bg.webp';
	import premiumWigBg from '#lib/assets/premium_wig_bg.webp';
	import naturalBeautyBg from '#lib/assets/natural_beauty_bg.webp';

	let s = $state<SiteSettings>(structuredClone(siteDefaults));
	let loading = $state(true);
	let saving = $state(false);
	let error = $state('');
	let saved = $state(false);

	admin
		.getSettings()
		.then((saved) => (s = mergeSettings(saved)))
		.catch((e) => (error = (e as Error).message))
		.finally(() => (loading = false));

	let products = $state<AdminProduct[]>([]);
	admin.listProducts().then((p) => (products = p)).catch(() => {});

	const wigsEtc = $derived(products.filter((p) => p.category !== 'hair-care'));
	const hairCare = $derived(products.filter((p) => p.category === 'hair-care'));

	/** Puts product `id` in slot `i` of a homepage list (4 slots; empty slots are skipped on the site). */
	function pick(list: string[], i: number, id: string) {
		const next = [...list];
		while (next.length < 4) next.push('');
		next[i] = id;
		saved = false;
		return next;
	}

	// Built-in photos, shown when no photo has been uploaded for that spot.
	const builtIn = { hero: heroBg, banner1: premiumWigBg, banner2: naturalBeautyBg };

	/** Pages a button or tile can link to. */
	const links = [
		{ href: '/shop', label: 'Shop: all products' },
		...categories.map((c) => ({ href: `/shop?category=${c.id}`, label: `Shop: ${c.label}` })),
		{ href: '/collections', label: 'All collections' },
		...collections.map((c) => ({ href: `/collections/${c.id}`, label: `Collection: ${c.name}` })),
		{ href: '/about', label: 'About' },
		{ href: '/contact', label: 'Contact' }
	];

	// ---------- Photos ----------

	let uploading = $state('');
	let photoError = $state('');

	async function upload(e: Event & { currentTarget: HTMLInputElement }, set: (url: string) => void, key: string) {
		const input = e.currentTarget;
		const file = input.files?.[0];
		input.value = '';
		if (!file) return;
		photoError = '';
		uploading = key;
		try {
			set(await admin.uploadImage(file, 'homepage'));
			saved = false;
		} catch (err) {
			photoError = (err as Error).message;
		} finally {
			uploading = '';
		}
	}

	// ---------- Save ----------

	async function save(e?: SubmitEvent) {
		e?.preventDefault();
		error = '';
		saved = false;
		saving = true;
		try {
			const data = $state.snapshot(s);
			data.home.featured.products = data.home.featured.products.filter(Boolean);
			data.home.hairCare.products = data.home.hairCare.products.filter(Boolean);
			await admin.saveSettings(data);
			applySettings(data);
			saved = true;
		} catch (err) {
			error = (err as Error).message;
		} finally {
			saving = false;
		}
	}

	function resetSection(key: keyof SiteSettings['home']) {
		if (!confirm('Put this section back to the original text and photos? You still need to click Save.')) return;
		(s.home as Record<string, unknown>)[key] = structuredClone(siteDefaults.home[key]);
	}
</script>

{#snippet photo(key: string, current: string, fallback: string, set: (url: string) => void, wide = true)}
	<div class="photo" class:wide>
		<img src={current || fallback} alt="" />
		<div class="photo-actions">
			<label class="btn small">
				<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onchange={(e) => upload(e, set, key)} />
				{uploading === key ? 'Uploading…' : 'Change photo'}
			</label>
			{#if current && current !== fallback}
				<button type="button" class="btn small" onclick={() => set('')}>Use original</button>
			{/if}
		</div>
	</div>
{/snippet}

{#snippet productPicker(list: string[], pool: AdminProduct[], set: (next: string[]) => void, emptyNote: string)}
	<div class="picks">
		{#each [0, 1, 2, 3] as i (i)}
			<ProductPicker slot={i + 1} value={list[i] ?? ''} products={pool} taken={list.filter((id, j) => id && j !== i)} onchange={(id) => set(pick(list, i, id))} />
		{/each}
	</div>
	{#if !list.some(Boolean)}<p class="hint">{emptyNote}</p>{/if}
{/snippet}

{#snippet linkPicker(id: string, value: string, set: (v: string) => void)}
	<select {id} value={links.some((l) => l.href === value) ? value : ''} onchange={(e) => e.currentTarget.value && set(e.currentTarget.value)}>
		{#each links as l (l.href)}<option value={l.href}>{l.label}</option>{/each}
		{#if !links.some((l) => l.href === value)}<option value="">Custom: {value}</option>{/if}
	</select>
{/snippet}

<form novalidate onsubmit={save} oninput={() => (saved = false)}>
	<div class="page-head">
		<div>
			<h1>Homepage</h1>
			<p>The text and photos on your homepage, top to bottom. <a href="/" target="_blank" rel="noopener">View homepage ↗</a></p>
		</div>
		<button class="btn primary" type="submit" disabled={saving || loading || !!uploading}>{saving ? 'Saving…' : 'Save changes'}</button>
	</div>

	{#if error}<p class="notice error" role="alert">{error}</p>{/if}
	{#if photoError}<p class="notice error" role="alert">{photoError}</p>{/if}
	{#if saved}<p class="notice" role="status">Saved. Your homepage shows the changes now (refresh it if it's already open).</p>{/if}

	{#if loading}
		<p class="muted">Loading…</p>
	{:else}
		<!-- 1. Hero -->
		<section class="panel">
			<div class="sec-head"><h2><span class="num">1</span> Top banner</h2><button type="button" class="link" onclick={() => resetSection('hero')}>Reset</button></div>
			<div class="split">
				{@render photo('hero', s.home.hero.image, builtIn.hero, (u) => (s.home.hero.image = u))}
				<div class="stack">
					<div class="field"><label for="h-title">Headline</label><input id="h-title" bind:value={s.home.hero.title} /></div>
					<div class="field"><label for="h-text">Text</label><textarea id="h-text" rows="3" bind:value={s.home.hero.text}></textarea></div>
					<div class="field"><label for="h-btn">Button text</label><input id="h-btn" bind:value={s.home.hero.buttonLabel} /><p class="hint">Scrolls down to the featured products.</p></div>
				</div>
			</div>
			<p class="hint">Use a wide photo (at least 1920 × 1080). The text sits on the bottom left, so keep faces to the right.</p>
		</section>

		<!-- 2. Featured -->
		<section class="panel stack">
			<div class="sec-head"><h2><span class="num">2</span> Featured products</h2><button type="button" class="link" onclick={() => resetSection('featured')}>Reset</button></div>
			<div class="grid-2">
				<div class="field"><label for="f-eye">Small heading</label><input id="f-eye" bind:value={s.home.featured.eyebrow} /></div>
				<div class="field"><label for="f-title">Title</label><input id="f-title" bind:value={s.home.featured.title} /></div>
			</div>
			<div class="field"><label for="f-desc">Description</label><textarea id="f-desc" rows="2" bind:value={s.home.featured.description}></textarea></div>
			<p class="label">The 4 products shown, left to right</p>
			{@render productPicker(s.home.featured.products, wigsEtc, (n) => (s.home.featured.products = n), 'None chosen yet, so the homepage picks 4 for you. Choose them here to decide exactly which appear.')}
		</section>

		<!-- 3. Banner 1 -->
		<section class="panel">
			<div class="sec-head"><h2><span class="num">3</span> Photo banner</h2><button type="button" class="link" onclick={() => resetSection('banner1')}>Reset</button></div>
			<div class="split">
				{@render photo('banner1', s.home.banner1.image, builtIn.banner1, (u) => (s.home.banner1.image = u))}
				<div class="stack">
					<div class="field"><label for="b1-title">Title</label><input id="b1-title" bind:value={s.home.banner1.title} /></div>
					<div class="field"><label for="b1-desc">Text</label><textarea id="b1-desc" rows="2" bind:value={s.home.banner1.description}></textarea></div>
					<div class="grid-2">
						<div class="field"><label for="b1-btn">Button text</label><input id="b1-btn" bind:value={s.home.banner1.buttonLabel} /></div>
						<div class="field"><label for="b1-link">Button goes to</label>{@render linkPicker('b1-link', s.home.banner1.buttonLink, (v) => (s.home.banner1.buttonLink = v))}</div>
					</div>
				</div>
			</div>
		</section>

		<!-- 4. About -->
		<section class="panel stack">
			<div class="sec-head"><h2><span class="num">4</span> About us & numbers</h2><button type="button" class="link" onclick={() => resetSection('about')}>Reset</button></div>
			<div class="grid-2">
				<div class="field"><label for="a-eye">Small heading</label><input id="a-eye" bind:value={s.home.about.eyebrow} /></div>
				<div class="field"><label for="a-title">Title</label><input id="a-title" bind:value={s.home.about.title} /></div>
			</div>
			<div class="field"><label for="a-desc">Text</label><textarea id="a-desc" rows="3" bind:value={s.home.about.description}></textarea></div>
			<div class="stats">
				{#each s.home.about.stats as stat, i (i)}
					<fieldset>
						<legend>Number {i + 1}</legend>
						<div class="stat-row">
							<input aria-label="Number {i + 1} value" type="number" min="0" bind:value={stat.value} />
							<input aria-label="Number {i + 1} suffix" placeholder="+" bind:value={stat.suffix} />
						</div>
						<input aria-label="Number {i + 1} label" bind:value={stat.label} />
					</fieldset>
				{/each}
			</div>
			<p class="hint">Shown as counters, e.g. “10K+ Happy Customers”. The small box is what follows the number (+, K+, %).</p>
		</section>

		<!-- 5. Shop by texture -->
		<section class="panel stack">
			<div class="sec-head"><h2><span class="num">5</span> Shop by texture</h2><button type="button" class="link" onclick={() => resetSection('textures')}>Reset</button></div>
			<div class="grid-2">
				<div class="field"><label for="t-eye">Small heading</label><input id="t-eye" bind:value={s.home.textures.eyebrow} /></div>
				<div class="field"><label for="t-title">Title</label><input id="t-title" bind:value={s.home.textures.title} /></div>
			</div>
			<div class="field"><label for="t-desc">Description</label><textarea id="t-desc" rows="2" bind:value={s.home.textures.description}></textarea></div>
			<div class="tiles">
				{#each s.home.textures.tiles as tile, i (i)}
					<div class="tile">
						{@render photo(`tile-${i}`, tile.image, siteDefaults.home.textures.tiles[i].image, (u) => (tile.image = u), false)}
						<div class="field"><label for="tile-{i}-name">Name</label><input id="tile-{i}-name" bind:value={tile.name} /></div>
						<div class="field"><label for="tile-{i}-link">Goes to</label>{@render linkPicker(`tile-${i}-link`, tile.link, (v) => (tile.link = v))}</div>
					</div>
				{/each}
			</div>
			<p class="hint">Portrait photos (4:5, e.g. 800 × 1000) look best.</p>
		</section>

		<!-- 6. Banner 2 -->
		<section class="panel">
			<div class="sec-head"><h2><span class="num">6</span> Second photo banner</h2><button type="button" class="link" onclick={() => resetSection('banner2')}>Reset</button></div>
			<div class="split">
				{@render photo('banner2', s.home.banner2.image, builtIn.banner2, (u) => (s.home.banner2.image = u))}
				<div class="stack">
					<div class="field"><label for="b2-title">Title</label><input id="b2-title" bind:value={s.home.banner2.title} /></div>
					<div class="field"><label for="b2-desc">Text</label><textarea id="b2-desc" rows="2" bind:value={s.home.banner2.description}></textarea></div>
					<div class="grid-2">
						<div class="field"><label for="b2-btn">Button text</label><input id="b2-btn" bind:value={s.home.banner2.buttonLabel} /></div>
						<div class="field"><label for="b2-link">Button goes to</label>{@render linkPicker('b2-link', s.home.banner2.buttonLink, (v) => (s.home.banner2.buttonLink = v))}</div>
					</div>
				</div>
			</div>
		</section>

		<!-- 7. Hair care -->
		<section class="panel stack">
			<div class="sec-head"><h2><span class="num">7</span> Hair care essentials</h2><button type="button" class="link" onclick={() => resetSection('hairCare')}>Reset</button></div>
			<div class="grid-2">
				<div class="field"><label for="c-eye">Small heading</label><input id="c-eye" bind:value={s.home.hairCare.eyebrow} /></div>
				<div class="field"><label for="c-title">Title</label><input id="c-title" bind:value={s.home.hairCare.title} /></div>
			</div>
			<div class="field"><label for="c-desc">Description</label><textarea id="c-desc" rows="2" bind:value={s.home.hairCare.description}></textarea></div>
			<p class="label">The 4 products shown, left to right</p>
			{@render productPicker(s.home.hairCare.products, hairCare, (n) => (s.home.hairCare.products = n), 'None chosen yet, so the homepage shows the first 4 Hair Care products from your shop.')}
			<p class="hint">Only Hair Care products are listed. To add a new one, <a href="/admin/products/new">add a product</a> with Category “Hair Care”, then choose it here.</p>
		</section>

		<div class="foot">
			<button class="btn primary" type="submit" disabled={saving || !!uploading}>{saving ? 'Saving…' : 'Save changes'}</button>
		</div>
	{/if}
</form>

<style>
	.page-head a {
		color: inherit;
	}

	.sec-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 16px;
	}

	.sec-head h2 {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 0;
	}

	.num {
		display: grid;
		place-items: center;
		width: 26px;
		height: 26px;
		border-radius: 50%;
		background: var(--ink);
		color: var(--lime);
		font-size: 13px;
		font-weight: 600;
	}

	.link {
		font-size: 14px;
		color: var(--text-muted);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.split {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: 24px;
		align-items: start;
	}

	.photo {
		display: grid;
		gap: 10px;
	}

	.photo img {
		width: 100%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: 12px;
		background: #f3f1ee;
	}

	.photo.wide img {
		aspect-ratio: 16 / 9;
	}

	.photo-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.photo-actions label {
		cursor: pointer;
	}

	.photo-actions input {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
	}

	.photo-actions label:focus-within {
		box-shadow: 0 0 0 3px rgba(17, 16, 19, 0.15);
	}

	.stats {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 12px;
	}

	fieldset {
		display: grid;
		gap: 8px;
		margin: 0;
		padding: 12px;
		border: 1px solid #ebe7e2;
		border-radius: 12px;
	}

	legend {
		padding: 0 4px;
		font-size: 13px;
		color: var(--text-muted);
	}

	.stat-row {
		display: grid;
		grid-template-columns: 1fr 64px;
		gap: 8px;
	}

	.tiles {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 16px;
	}

	.tile {
		display: grid;
		align-content: start;
		gap: 12px;
	}

	.label {
		margin: 8px 0 0;
		font-size: 14px;
		font-weight: 500;
	}

	.picks {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 200px));
		gap: 16px;
	}





	.hint a {
		color: inherit;
	}

	.foot {
		display: flex;
		justify-content: flex-end;
		margin-top: 20px;
	}

	@media (max-width: 1000px) {
		.split {
			grid-template-columns: 1fr;
		}

		.stats,
		.tiles,
		.picks {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
