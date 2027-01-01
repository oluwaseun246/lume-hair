<!-- About page, customer reviews and the FAQ, saved with the store settings (site.content). -->
<script lang="ts">
	import { admin } from '#lib/admin.svelte.ts';
	import { mergeSettings, siteDefaults, applySettings, type SiteSettings } from '#lib/site.ts';
	import PhotoField from '../PhotoField.svelte';
	import gluelessImg from '#lib/assets/glueless_mg.webp';
	import sarahAvatar from '#lib/assets/sarah_avatar.webp';
	import danielleAvatar from '#lib/assets/danielle_avatar.webp';
	import michelleAvatar from '#lib/assets/michelle_avatar.webp';
	import naomiImg from '#lib/assets/naomi_img.webp';
	import jessicaImg from '#lib/assets/jessica_img.webp';
	import oliviaImg from '#lib/assets/olivia_img.webp';

	let s = $state<SiteSettings>(structuredClone(siteDefaults));
	let loading = $state(true);
	let saving = $state(false);
	let error = $state('');
	let saved = $state(false);
	let tab = $state<'about' | 'reviews' | 'faq'>('about');

	admin
		.getSettings()
		.then((saved) => (s = mergeSettings(saved)))
		.catch((e) => (error = (e as Error).message))
		.finally(() => (loading = false));

	const avatars = [sarahAvatar, danielleAvatar, michelleAvatar];
	const cardPhotos = [naomiImg, jessicaImg, oliviaImg];

	async function save(e?: SubmitEvent) {
		e?.preventDefault();
		error = '';
		saved = false;
		saving = true;
		try {
			const data = $state.snapshot(s);
			data.content.faq = data.content.faq.filter((f) => f.q.trim() || f.a.trim());
			await admin.saveSettings(data);
			applySettings(data);
			saved = true;
		} catch (err) {
			error = (err as Error).message;
		} finally {
			saving = false;
		}
	}

	function move<T>(list: T[], i: number, by: -1 | 1) {
		const j = i + by;
		if (j < 0 || j >= list.length) return;
		[list[i], list[j]] = [list[j], list[i]];
		saved = false;
	}

	const tabs = [
		{ id: 'about', label: 'About page' },
		{ id: 'reviews', label: 'Customer reviews' },
		{ id: 'faq', label: 'FAQ' }
	] as const;
	const viewLink = $derived(tab === 'about' ? '/about' : tab === 'faq' ? '/contact#faq' : '/#testimonials');
</script>

<form novalidate onsubmit={save} oninput={() => (saved = false)}>
	<div class="page-head">
		<div>
			<h1>Pages</h1>
			<p>Your About page, customer reviews and frequently asked questions. <a href={viewLink} target="_blank" rel="noopener">View on site ↗</a></p>
		</div>
		<button class="btn primary" type="submit" disabled={saving || loading}>{saving ? 'Saving…' : 'Save changes'}</button>
	</div>

	<div class="tabs" role="tablist" aria-label="Sections">
		{#each tabs as t (t.id)}
			<button type="button" role="tab" aria-selected={tab === t.id} class:active={tab === t.id} onclick={() => (tab = t.id)}>{t.label}</button>
		{/each}
	</div>

	{#if error}<p class="notice error" role="alert">{error}</p>{/if}
	{#if saved}<p class="notice" role="status">Saved. The site shows the changes now (refresh any open page).</p>{/if}

	{#if loading}
		<p class="muted">Loading…</p>
	{:else if tab === 'about'}
		{@const about = s.content.about}
		<section class="panel stack">
			<h2>Top of the page</h2>
			<div class="field">
				<label for="ab-hero">Intro line</label>
				<textarea id="ab-hero" rows="2" bind:value={about.heroText}></textarea>
				<p class="hint">Under the “About {s.shortName}” title. The story and numbers below it are edited in <a href="/admin/homepage">Homepage → About us & numbers</a> (they're shared).</p>
			</div>
		</section>

		<section class="panel stack">
			<h2>What you stand for</h2>
			<div class="grid-2">
				<div class="field"><label for="ab-veye">Small heading</label><input id="ab-veye" bind:value={about.valuesEyebrow} /></div>
				<div class="field"><label for="ab-vtitle">Title</label><input id="ab-vtitle" bind:value={about.valuesTitle} /></div>
			</div>
			<div class="cards">
				{#each about.values as v, i (i)}
					<fieldset>
						<legend>Point {i + 1}</legend>
						<input aria-label="Point {i + 1} title" placeholder="Title" bind:value={v.title} />
						<textarea aria-label="Point {i + 1} text" rows="3" placeholder="A sentence or two" bind:value={v.text}></textarea>
					</fieldset>
				{/each}
			</div>
			<p class="hint">Leave a title empty to hide that point.</p>
		</section>

		<section class="panel stack">
			<h2>How it's made</h2>
			<div class="split">
				<PhotoField value={about.processImage} fallback={gluelessImg} onchange={(u) => ((about.processImage = u), (saved = false))} />
				<div class="stack">
					<div class="grid-2">
						<div class="field"><label for="ab-peye">Small heading</label><input id="ab-peye" bind:value={about.processEyebrow} /></div>
						<div class="field"><label for="ab-ptitle">Title</label><input id="ab-ptitle" bind:value={about.processTitle} /></div>
					</div>
					<div class="field"><label for="ab-ptext">Text</label><textarea id="ab-ptext" rows="2" bind:value={about.processText}></textarea></div>
					{#each about.steps as st, i (i)}
						<fieldset>
							<legend>Step {i + 1}</legend>
							<input aria-label="Step {i + 1} title" placeholder="Title" bind:value={st.title} />
							<textarea aria-label="Step {i + 1} text" rows="2" bind:value={st.text}></textarea>
						</fieldset>
					{/each}
				</div>
			</div>
		</section>
	{:else if tab === 'reviews'}
		{@const t = s.content.testimonials}
		<section class="panel stack">
			<h2>Section heading</h2>
			<p class="hint">Shown on the homepage and the About page.</p>
			<div class="field"><label for="tm-title">Title</label><input id="tm-title" bind:value={t.title} /></div>
			<div class="field"><label for="tm-desc">Description</label><textarea id="tm-desc" rows="2" bind:value={t.description}></textarea></div>
		</section>

		<section class="panel stack">
			<h2>Written reviews</h2>
			<div class="cards three">
				{#each t.quotes as r, i (i)}
					<fieldset>
						<legend>Review {i + 1}</legend>
						<div class="avatar-row">
							<div class="avatar"><PhotoField value={r.photo} fallback={avatars[i]} ratio="1 / 1" label="Photo" onchange={(u) => ((r.photo = u), (saved = false))} /></div>
						</div>
						<textarea aria-label="Review {i + 1} text" rows="4" bind:value={r.quote}></textarea>
						<div class="grid-2">
							<input aria-label="Review {i + 1} name" placeholder="Name" bind:value={r.name} />
							<input aria-label="Review {i + 1} city" placeholder="City" bind:value={r.city} />
						</div>
					</fieldset>
				{/each}
			</div>
		</section>

		<section class="panel stack">
			<h2>Photo reviews</h2>
			<p class="hint">Customer photos with their name and city. Leave a name empty to hide that card.</p>
			<div class="cards three">
				{#each t.photos as r, i (i)}
					<fieldset>
						<legend>Photo {i + 1}</legend>
						<PhotoField value={r.photo} fallback={cardPhotos[i]} ratio="462 / 513" onchange={(u) => ((r.photo = u), (saved = false))} />
						<div class="grid-2">
							<input aria-label="Photo {i + 1} name" placeholder="Name" bind:value={r.name} />
							<input aria-label="Photo {i + 1} city" placeholder="City" bind:value={r.city} />
						</div>
					</fieldset>
				{/each}
			</div>
		</section>
	{:else}
		<section class="panel stack">
			<h2>Frequently asked questions</h2>
			<p class="hint">
				Shown on the Contact page. You can write <code>{'{returnDays}'}</code>, <code>{'{dispatchDays}'}</code> or <code>{'{shortName}'}</code> and
				they're filled in from Settings.
			</p>
			{#each s.content.faq as f, i (i)}
				<div class="faq">
					<div class="faq-fields">
						<input aria-label="Question {i + 1}" placeholder="Question" bind:value={f.q} />
						<textarea aria-label="Answer {i + 1}" rows="3" placeholder="Answer" bind:value={f.a}></textarea>
					</div>
					<div class="faq-actions">
						<button type="button" class="icon" onclick={() => move(s.content.faq, i, -1)} disabled={i === 0} aria-label="Move question {i + 1} up">↑</button>
						<button type="button" class="icon" onclick={() => move(s.content.faq, i, 1)} disabled={i === s.content.faq.length - 1} aria-label="Move question {i + 1} down">↓</button>
						<button type="button" class="icon danger" onclick={() => (s.content.faq.splice(i, 1), (saved = false))} aria-label="Delete question {i + 1}">×</button>
					</div>
				</div>
			{/each}
			<button type="button" class="btn small add" onclick={() => s.content.faq.push({ q: '', a: '' })}>+ Add question</button>
		</section>
	{/if}

	{#if !loading}
		<div class="foot">
			<button class="btn primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
		</div>
	{/if}
</form>

<style>
	.page-head a,
	.hint a {
		color: inherit;
	}

	.tabs {
		display: flex;
		gap: 4px;
		margin-bottom: 20px;
		padding: 4px;
		width: fit-content;
		border-radius: 999px;
		background: #ebe7e2;
	}

	.tabs button {
		padding: 8px 16px;
		border-radius: 999px;
		font-size: 14px;
		font-weight: 500;
		color: var(--text-muted);
	}

	.tabs button.active {
		background: var(--white);
		color: var(--text-dark);
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
	}

	.cards {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 12px;
	}

	.cards.three {
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}

	fieldset {
		display: grid;
		align-content: start;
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

	.split {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
		gap: 24px;
		align-items: start;
	}

	.avatar {
		width: 110px;
	}

	.faq {
		display: flex;
		gap: 10px;
		padding: 12px;
		border: 1px solid #ebe7e2;
		border-radius: 12px;
	}

	.faq-fields {
		display: grid;
		flex: 1;
		gap: 8px;
	}

	.faq-fields input {
		font-weight: 500;
	}

	.faq-actions {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.icon {
		display: grid;
		place-items: center;
		width: 30px;
		height: 30px;
		border: 1px solid #dcd8d3;
		border-radius: 8px;
		background: var(--white);
	}

	.icon:disabled {
		opacity: 0.3;
	}

	.icon.danger:hover {
		border-color: #b42318;
		color: #b42318;
	}

	.add {
		justify-self: start;
	}

	.foot {
		display: flex;
		justify-content: flex-end;
		margin-top: 20px;
	}

	@media (max-width: 1000px) {
		.cards,
		.cards.three,
		.split {
			grid-template-columns: 1fr;
		}
	}
</style>
