<!-- Add / edit product form, used by /admin/products/new and /admin/products/[id]. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { untrack } from 'svelte';
	import { admin, type AdminProduct } from '#lib/admin.svelte.ts';
	import { categories, textures, careTypes, badges, defaultSpecs } from '#lib/data/catalog.ts';
	import { optionsFor } from '#lib/pricing.ts';
	import { slugify } from '#lib/store-types.ts';
	import { money } from '#lib/components/cart/format.ts';

	type Props = { product?: AdminProduct };
	let { product }: Props = $props();

	// The form edits a copy; it's re-created (keyed) when a different product loads.
	// svelte-ignore state_referenced_locally
	const editing = !!product;
	// svelte-ignore state_referenced_locally
	const originalId = product?.id;

	// svelte-ignore state_referenced_locally
	let p = $state<AdminProduct>(
		product
			? structuredClone($state.snapshot(product))
			: {
					id: '',
					name: '',
					price: 0,
					image: '',
					images: [],
					category: 'wigs',
					texture: undefined,
					badge: undefined,
					description: '',
					inStock: true,
					featured: false,
					published: true,
					sort: 0
				}
	);

	// The web address follows the name until it's edited by hand.
	let slugTouched = $state(editing);
	$effect(() => {
		if (!slugTouched) p.id = slugify(p.name);
	});

	// Hair care has a type instead of a texture.
	$effect(() => {
		if (p.category === 'hair-care') p.texture = undefined;
		else p.careType = undefined;
	});

	// ---------- Options (Length, Density…) and Details ----------

	type Group = { name: string; choices: { label: string; extra: number }[] };
	type Row = { label: string; value: string };
	const standardOptions = (cat: AdminProduct['category']): Group[] => structuredClone(optionsFor[cat]);
	const standardSpecs = (cat: AdminProduct['category']): Row[] => defaultSpecs[cat].map(([label, value]) => ({ label, value }));

	// svelte-ignore state_referenced_locally
	let groups = $state<Group[]>(structuredClone(p.options ?? optionsFor[p.category]));
	// svelte-ignore state_referenced_locally
	let specs = $state<Row[]>((p.specs ?? defaultSpecs[p.category]).map(([label, value]) => ({ label, value })));
	// Until edited by hand, options and details follow the category.
	// svelte-ignore state_referenced_locally
	let groupsTouched = $state(!!p.options);
	// svelte-ignore state_referenced_locally
	let specsTouched = $state(!!p.specs);
	let firstRun = true;
	$effect(() => {
		const cat = p.category;
		if (firstRun) {
			firstRun = false;
			return;
		}
		untrack(() => {
			if (!groupsTouched) groups = standardOptions(cat);
			if (!specsTouched) specs = standardSpecs(cat);
		});
	});

	const categoryName = $derived(categories.find((c) => c.id === p.category)?.label ?? '');

	// ---------- Photos ----------

	let uploading = $state(0);
	let dragOver = $state(false);
	let photoError = $state('');
	async function addFiles(files: FileList | File[]) {
		photoError = '';
		const list = [...files];
		uploading += list.length;
		await Promise.all(
			list.map(async (file) => {
				try {
					const url = await admin.uploadImage(file, p.id || 'new');
					p.images = [...p.images, url];
				} catch (e) {
					photoError = (e as Error).message;
				} finally {
					uploading--;
				}
			})
		);
	}

	function onDrop(e: DragEvent) {
		e.preventDefault();
		dragOver = false;
		if (e.dataTransfer?.files.length) addFiles(e.dataTransfer.files);
	}

	function move(i: number, by: number) {
		const imgs = [...p.images];
		const [x] = imgs.splice(i, 1);
		imgs.splice(i + by, 0, x);
		p.images = imgs;
	}

	function removeImage(i: number) {
		const [url] = p.images.splice(i, 1);
		p.images = [...p.images];
		// Only delete from storage if this product wasn't saved with it (saved ones are cleaned up on save).
		if (!product?.images.includes(url)) admin.removeImage(url).catch(() => {});
	}

	// ---------- Save / delete ----------

	let errors = $state<Record<string, string>>({});
	let saving = $state(false);
	let formError = $state('');

	function validate() {
		const e: Record<string, string> = {};
		if (!p.name.trim()) e.name = 'Give the product a name.';
		if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id)) e.id = 'Use lowercase letters, numbers and dashes, e.g. silk-straight-wig.';
		if (!(p.price > 0)) e.price = 'Enter a price above $0.';
		if (p.compareAt != null && p.compareAt !== 0 && p.compareAt <= p.price) e.compareAt = 'The original price should be higher than the price.';
		if (!p.images.length) e.images = 'Add at least one photo.';
		groups.forEach((g, i) => {
			if (!g.name.trim()) e[`g${i}`] = 'Give this option a name, e.g. Length.';
			else if (!g.choices.some((c) => c.label.trim())) e[`g${i}`] = `Add at least one choice for ${g.name}, or remove it.`;
			else {
				const labels = g.choices.map((c) => c.label.trim().toLowerCase()).filter(Boolean);
				if (new Set(labels).size !== labels.length) e[`g${i}`] = `Two ${g.name} choices have the same name.`;
			}
		});
		errors = e;
		return !Object.keys(e).length;
	}

	async function save(e: SubmitEvent) {
		e.preventDefault();
		formError = '';
		if (!validate()) {
			document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
			return;
		}
		saving = true;
		try {
			const clean = {
				...p,
				name: p.name.trim(),
				compareAt: p.compareAt || undefined,
				image: p.images[0],
				options: groups.map((g) => ({
					name: g.name.trim(),
					choices: g.choices.filter((c) => c.label.trim()).map((c) => ({ label: c.label.trim(), extra: Math.max(0, Number(c.extra) || 0) }))
				})),
				specs: specs.filter((r) => r.label.trim() && r.value.trim()).map((r) => [r.label.trim(), r.value.trim()] as [string, string])
			};
			await admin.saveProduct(clean, originalId);
			// Photos removed from a saved product: delete them from storage now.
			for (const url of product?.images ?? []) if (!p.images.includes(url)) admin.removeImage(url).catch(() => {});
			await goto(`/admin/products?saved=${encodeURIComponent(clean.name)}`);
		} catch (err) {
			formError = (err as Error).message;
		} finally {
			saving = false;
		}
	}

	let deleting = $state(false);
	async function remove() {
		if (!product || !confirm(`Delete “${product.name}”? This can't be undone. (To take it off the shop for now, untick “Show on store” instead.)`)) return;
		deleting = true;
		try {
			await admin.deleteProduct(product);
			await goto(`/admin/products?deleted=${encodeURIComponent(product.name)}`);
		} catch (err) {
			formError = (err as Error).message;
			deleting = false;
		}
	}

	const num = (v: string) => (v === '' ? undefined : Number(v));
</script>

<form class="form" novalidate onsubmit={save}>
	<div class="page-head">
		<div>
			<a class="crumb" href="/admin/products">← Products</a>
			<h1>{editing ? p.name || 'Edit product' : 'Add product'}</h1>
		</div>
		<div class="head-actions">
			{#if editing && product?.published}
				<a class="btn" href="/shop/{originalId}" target="_blank" rel="noopener">View on store ↗</a>
			{/if}
			<button class="btn primary" type="submit" disabled={saving || uploading > 0}>
				{saving ? 'Saving…' : uploading ? 'Uploading photos…' : 'Save product'}
			</button>
		</div>
	</div>

	{#if formError}<p class="notice error" role="alert">{formError}</p>{/if}

	<div class="layout">
		<div class="main">
			<section class="panel stack">
				<h2>Details</h2>
				<div class="field">
					<label for="pf-name">Name</label>
					<input id="pf-name" bind:value={p.name} placeholder="e.g. Silk Straight HD Lace Wig" aria-invalid={!!errors.name} />
					{#if errors.name}<p class="error-text">{errors.name}</p>{/if}
				</div>
				<div class="field">
					<label for="pf-desc">Description</label>
					<textarea id="pf-desc" bind:value={p.description} placeholder="What makes it special: hair type, lace, cap, how it wears…"></textarea>
					<p class="hint">Shown under the price on the product page.</p>
				</div>
				<div class="field">
					<label for="pf-slug">Web address</label>
					<div class="slug">
						<span>/shop/</span>
						<input id="pf-slug" bind:value={p.id} oninput={() => (slugTouched = true)} aria-invalid={!!errors.id} />
					</div>
					{#if errors.id}<p class="error-text">{errors.id}</p>{:else}<p class="hint">Made from the name. Changing it later breaks old links to this product.</p>{/if}
				</div>
			</section>

			<section class="panel">
				<h2>Photos</h2>
				<div
					class="drop"
					class:over={dragOver}
					role="group"
					aria-label="Upload photos"
					ondragover={(e) => {
						e.preventDefault();
						dragOver = true;
					}}
					ondragleave={() => (dragOver = false)}
					ondrop={onDrop}
				>
					{#if p.images.length}
						<ul class="photos">
							{#each p.images as url, i (url)}
								<li class:main-photo={i === 0}>
									<img src={url} alt="Photo {i + 1}" />
									{#if i === 0}<span class="main-tag">Main</span>{/if}
									<div class="photo-actions">
										{#if i > 0}<button type="button" onclick={() => move(i, -1)} aria-label="Move photo {i + 1} earlier">←</button>{/if}
										{#if i < p.images.length - 1}<button type="button" onclick={() => move(i, 1)} aria-label="Move photo {i + 1} later">→</button>{/if}
										<button type="button" onclick={() => removeImage(i)} aria-label="Remove photo {i + 1}">✕</button>
									</div>
								</li>
							{/each}
							{#each { length: uploading } as _, i (i)}
								<li class="placeholder"><span>Uploading…</span></li>
							{/each}
						</ul>
					{:else if uploading}
						<p class="muted">Uploading {uploading} photo{uploading === 1 ? '' : 's'}…</p>
					{/if}
					<label class="upload">
						<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onchange={(e) => {
							const input = e.currentTarget;
							if (input.files?.length) addFiles(input.files);
							input.value = '';
						}} />
						<span class="btn">Upload photos</span>
						<span class="hint">or drag them here · JPG, PNG or WebP, up to 5 MB each · portrait (4:5) looks best</span>
					</label>
				</div>
				{#if photoError}<p class="error-text">{photoError}</p>{/if}
				{#if errors.images}<p class="error-text">{errors.images}</p>{/if}
				<p class="hint">The first photo is the main one on the shop. Use the arrows to reorder.</p>
			</section>

			<section class="panel stack">
				<h2>Pricing</h2>
				<div class="grid-2">
					<div class="field">
						<label for="pf-price">Price (USD)</label>
						<input id="pf-price" type="number" min="0" step="0.01" inputmode="decimal" value={p.price || ''} oninput={(e) => (p.price = num(e.currentTarget.value) ?? 0)} aria-invalid={!!errors.price} />
						{#if errors.price}<p class="error-text">{errors.price}</p>{:else}<p class="hint">For the shortest length / lowest option.</p>{/if}
					</div>
					<div class="field">
						<label for="pf-compare">Original price <span class="muted">(optional)</span></label>
						<input id="pf-compare" type="number" min="0" step="0.01" inputmode="decimal" value={p.compareAt ?? ''} oninput={(e) => (p.compareAt = num(e.currentTarget.value))} aria-invalid={!!errors.compareAt} />
						{#if errors.compareAt}<p class="error-text">{errors.compareAt}</p>{:else}<p class="hint">Shown crossed out, for items on sale.</p>{/if}
					</div>
				</div>

			</section>

			<section class="panel stack">
				<div class="sec-head">
					<h2>Options customers choose</h2>
					<button type="button" class="link" onclick={() => { groups = standardOptions(p.category); groupsTouched = false; }}>Use standard {categoryName} options</button>
				</div>
				<p class="hint">Shown as buttons on the product page. The first choice is picked by default. “Extra” is added to the price above (0 = no extra).</p>

				{#each groups as g, gi (gi)}
					<div class="group" oninput={() => (groupsTouched = true)}>
						<div class="group-head">
							<input aria-label="Option name" placeholder="Option name, e.g. Length" bind:value={g.name} aria-invalid={!!errors[`g${gi}`]} />
							<button type="button" class="btn small" onclick={() => { groups.splice(gi, 1); groupsTouched = true; }}>Remove option</button>
						</div>
						<div class="choices">
							{#each g.choices as c, ci (ci)}
								<div class="choice">
									<input aria-label="{g.name || 'Option'} choice {ci + 1}" placeholder='e.g. 18"' bind:value={c.label} />
									<span class="extra">
										<span aria-hidden="true">+$</span>
										<input aria-label="Extra price for {c.label || `choice ${ci + 1}`}" type="number" min="0" step="1" inputmode="decimal" bind:value={c.extra} />
									</span>
									<button type="button" class="x" aria-label="Remove {c.label || 'choice'}" onclick={() => { g.choices.splice(ci, 1); groupsTouched = true; }}>×</button>
								</div>
							{/each}
							<button type="button" class="add" onclick={() => { g.choices.push({ label: '', extra: 0 }); groupsTouched = true; }}>+ Add choice</button>
						</div>
						{#if errors[`g${gi}`]}<p class="error-text">{errors[`g${gi}`]}</p>{/if}
					</div>
				{:else}
					<p class="muted">No options. Customers just choose a quantity.</p>
				{/each}
				{#if groups.length < 4}
					<button type="button" class="btn small add-group" onclick={() => { groups.push({ name: '', choices: [{ label: '', extra: 0 }] }); groupsTouched = true; }}>+ Add option (e.g. Colour, Size)</button>
				{/if}
			</section>

			<section class="panel stack">
				<div class="sec-head">
					<h2>Details table</h2>
					<button type="button" class="link" onclick={() => { specs = standardSpecs(p.category); specsTouched = false; }}>Use standard {categoryName} details</button>
				</div>
				<p class="hint">The “Details” table on the product page. Empty rows are left out.</p>
				<div class="specs" oninput={() => (specsTouched = true)}>
					{#each specs as r, i (i)}
						<div class="spec">
							<input aria-label="Detail {i + 1} name" placeholder="e.g. Lace" bind:value={r.label} />
							<input aria-label="Detail {i + 1} value" placeholder="e.g. HD 13x4 lace front" bind:value={r.value} />
							<button type="button" class="x" aria-label="Remove {r.label || 'row'}" onclick={() => { specs.splice(i, 1); specsTouched = true; }}>×</button>
						</div>
					{/each}
				</div>
				<button type="button" class="add" onclick={() => { specs.push({ label: '', value: '' }); specsTouched = true; }}>+ Add row</button>
			</section>
		</div>

		<aside class="side">
			<section class="panel stack">
				<h2>Status</h2>
				<label class="check">
					<input type="checkbox" bind:checked={p.published} />
					<span>Show on store <small>Untick to hide it without deleting.</small></span>
				</label>
				<label class="check">
					<input type="checkbox" bind:checked={p.inStock} />
					<span>In stock <small>Untick to show “Sold out”.</small></span>
				</label>
				<p class="hint">To show it on the homepage, pick it in <a href="/admin/homepage">Homepage</a>.</p>
			</section>

			<section class="panel stack">
				<h2>Organise</h2>
				<div class="field">
					<label for="pf-cat">Category</label>
					<select id="pf-cat" bind:value={p.category}>
						{#each categories as c (c.id)}<option value={c.id}>{c.label}</option>{/each}
					</select>
				</div>
				{#if p.category === 'hair-care'}
					<div class="field">
						<label for="pf-type">Type</label>
						<select id="pf-type" value={p.careType ?? ''} onchange={(e) => (p.careType = (e.currentTarget.value || undefined) as typeof p.careType)}>
							<option value="">Choose a type</option>
							{#each careTypes as t (t.id)}<option value={t.id}>{t.label}</option>{/each}
						</select>
						<p class="hint">Shoppers can filter Hair Care by type in the shop.</p>
					</div>
				{:else}
					<div class="field">
						<label for="pf-tex">Texture</label>
						<select id="pf-tex" value={p.texture ?? ''} onchange={(e) => (p.texture = (e.currentTarget.value || undefined) as typeof p.texture)}>
							<option value="">None</option>
							{#each textures as t (t.id)}<option value={t.id}>{t.label}</option>{/each}
						</select>
						<p class="hint">Also places it in that texture's collection.</p>
					</div>
				{/if}
				<div class="field">
					<label for="pf-badge">Badge</label>
					<select id="pf-badge" value={p.badge ?? ''} onchange={(e) => (p.badge = (e.currentTarget.value || undefined) as typeof p.badge)}>
						<option value="">None</option>
						{#each badges as b (b)}<option value={b}>{b}</option>{/each}
					</select>
				</div>
			</section>

			{#if editing}
				<section class="panel danger-zone">
					<button type="button" class="btn danger" onclick={remove} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete product'}</button>
				</section>
			{/if}
		</aside>
	</div>
</form>

<style>
	.crumb {
		display: inline-block;
		margin-bottom: 6px;
		font-size: 14px;
		color: var(--text-muted);
		text-decoration: none;
	}

	.crumb:hover {
		color: var(--text-dark);
	}

	.head-actions {
		display: flex;
		gap: 10px;
	}

	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 320px;
		gap: 20px;
		align-items: start;
	}

	.main,
	.side {
		display: grid;
		gap: 20px;
	}

	.main :global(.panel + .panel),
	.side :global(.panel + .panel) {
		margin-top: 0;
	}

	.panel h2 {
		margin-bottom: 0;
	}

	.slug {
		display: flex;
		align-items: center;
		border: 1px solid #dcd8d3;
		border-radius: 10px;
		background: #f7f5f2;
	}

	.slug span {
		padding-left: 12px;
		font-size: 15px;
		color: var(--text-muted);
	}

	.slug input {
		border: 0 !important;
		border-radius: 0 10px 10px 0 !important;
	}

	/* ---------- Photos ---------- */

	.drop {
		display: grid;
		gap: 16px;
		margin-top: 16px;
		padding: 16px;
		border: 2px dashed #dcd8d3;
		border-radius: 14px;
		transition:
			border-color 0.2s,
			background 0.2s;
	}

	.drop.over {
		border-color: var(--ink);
		background: #f7f5f2;
	}

	.photos {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
		gap: 12px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.photos li {
		position: relative;
		aspect-ratio: 4 / 5;
		overflow: hidden;
		border-radius: 10px;
		background: #f3f1ee;
	}

	.photos li.main-photo {
		box-shadow: 0 0 0 2px var(--ink);
	}

	.photos img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.placeholder {
		display: grid;
		place-items: center;
		font-size: 13px;
		color: var(--text-muted);
	}

	.main-tag {
		position: absolute;
		top: 8px;
		left: 8px;
		padding: 2px 8px;
		border-radius: 999px;
		background: var(--ink);
		color: var(--lime);
		font-size: 11px;
		font-weight: 600;
	}

	.photo-actions {
		position: absolute;
		right: 6px;
		bottom: 6px;
		display: flex;
		gap: 4px;
	}

	.photo-actions button {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.92);
		font-size: 13px;
		box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
	}

	.photo-actions button:hover {
		background: var(--white);
	}

	.upload {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
		cursor: pointer;
	}

	.upload input {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
	}

	.upload:focus-within .btn {
		box-shadow: 0 0 0 3px rgba(17, 16, 19, 0.15);
	}

	.sec-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 8px;
	}

	.link {
		font-size: 13px;
		color: var(--text-muted);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.group {
		display: grid;
		gap: 10px;
		padding: 14px;
		border: 1px solid #ebe7e2;
		border-radius: 12px;
		background: #faf9f7;
	}

	.group-head {
		display: flex;
		gap: 8px;
	}

	.group-head input {
		flex: 1;
		font-weight: 500;
	}

	.choices {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.choice,
	.spec {
		display: flex;
		align-items: center;
		gap: 4px;
	}

	.choice {
		padding: 4px;
		border: 1px solid #dcd8d3;
		border-radius: 10px;
		background: var(--white);
	}

	.choice > input {
		width: 90px;
		padding: 6px 8px !important;
		border: 0 !important;
	}

	.extra {
		display: flex;
		align-items: center;
		padding-left: 6px;
		border-left: 1px solid #ebe7e2;
		font-size: 13px;
		color: var(--text-muted);
	}

	.extra input {
		width: 64px;
		padding: 6px 4px !important;
		border: 0 !important;
	}

	.x {
		display: grid;
		place-items: center;
		flex: none;
		width: 26px;
		height: 26px;
		border-radius: 50%;
		color: var(--text-muted);
		font-size: 16px;
	}

	.x:hover {
		background: #f3f1ee;
		color: #b42318;
	}

	.add {
		justify-self: start;
		padding: 6px 2px;
		font-size: 14px;
		font-weight: 500;
		color: var(--plum);
	}

	.add-group {
		justify-self: start;
	}

	.specs {
		display: grid;
		gap: 8px;
	}

	.spec input:first-child {
		flex: 0 0 34%;
	}

	.spec input:nth-child(2) {
		flex: 1;
	}

	.danger-zone {
		display: flex;
		justify-content: flex-start;
	}

	@media (max-width: 980px) {
		.layout {
			grid-template-columns: 1fr;
		}
	}
</style>
