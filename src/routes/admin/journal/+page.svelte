<!-- Journal articles: list, write, edit, publish. Saved with the store settings (site.content.journal). -->
<script lang="ts">
	import { admin, type AdminProduct } from '#lib/admin.svelte.ts';
	import { mergeSettings, siteDefaults, applySettings, type SiteSettings } from '#lib/site.ts';
	import { formatDate, toArticle, type JournalPost } from '#lib/data/journal.ts';
	import { slugify } from '#lib/store-types.ts';
	import PhotoField from '../PhotoField.svelte';
	import ProductPicker from '../homepage/ProductPicker.svelte';

	let s = $state<SiteSettings>(structuredClone(siteDefaults));
	let loading = $state(true);
	let saving = $state(false);
	let error = $state('');
	let notice = $state('');
	let products = $state<AdminProduct[]>([]);

	admin
		.getSettings()
		.then((saved) => (s = mergeSettings(saved)))
		.catch((e) => (error = (e as Error).message))
		.finally(() => (loading = false));
	admin.listProducts().then((p) => (products = p)).catch(() => {});

	const posts = $derived(s.content.journal.toSorted((a, b) => b.date.localeCompare(a.date)));
	const categories = $derived([...new Set(['Guides', 'Care', 'Styling', ...s.content.journal.map((p) => p.category).filter(Boolean)])]);

	// ---------- Editing ----------

	/** Index in s.content.journal of the article being edited, or null for the list. */
	let editing = $state<number | null>(null);
	let draft = $state<JournalPost | null>(null);
	let slugTouched = $state(false);
	let errors = $state<Record<string, string>>({});

	function open(post: JournalPost) {
		editing = s.content.journal.indexOf(post);
		draft = structuredClone($state.snapshot(post));
		slugTouched = true;
		errors = {};
		notice = '';
		scrollTo({ top: 0 });
	}

	function create() {
		editing = -1;
		draft = { slug: '', title: '', excerpt: '', category: 'Guides', date: new Date().toISOString().slice(0, 10), image: '', body: '', shop: [], published: true };
		slugTouched = false;
		errors = {};
		notice = '';
		scrollTo({ top: 0 });
	}

	$effect(() => {
		if (draft && !slugTouched) draft.slug = slugify(draft.title);
	});

	function validate(d: JournalPost) {
		const e: Record<string, string> = {};
		if (!d.title.trim()) e.title = 'Give the article a title.';
		if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.slug)) e.slug = 'Use lowercase letters, numbers and dashes.';
		else if (s.content.journal.some((p, i) => p.slug === d.slug && i !== editing)) e.slug = 'Another article already uses this web address.';
		if (!d.body.trim()) e.body = 'Write the article.';
		if (!d.image) e.image = 'Add a cover photo.';
		errors = e;
		return !Object.keys(e).length;
	}

	async function persist(message: string) {
		saving = true;
		error = '';
		try {
			const data = $state.snapshot(s);
			await admin.saveSettings(data);
			applySettings(data);
			notice = message;
			return true;
		} catch (err) {
			error = (err as Error).message;
			return false;
		} finally {
			saving = false;
		}
	}

	async function saveDraft(e: SubmitEvent) {
		e.preventDefault();
		if (!draft || !validate(draft)) return;
		const post = { ...$state.snapshot(draft), title: draft.title.trim(), excerpt: draft.excerpt.trim(), category: draft.category.trim() || 'Guides' };
		post.shop = post.shop.filter(Boolean);
		const before = structuredClone($state.snapshot(s.content.journal));
		if (editing === -1 || editing === null) s.content.journal.push(post);
		else s.content.journal[editing] = post;
		if (await persist(`“${post.title}” saved${post.published ? ' and live on the Journal' : ' as a draft'}.`)) {
			editing = null;
			draft = null;
		} else s.content.journal = before;
	}

	async function remove(post: JournalPost) {
		if (!confirm(`Delete “${post.title}”? This can't be undone.`)) return;
		const before = structuredClone($state.snapshot(s.content.journal));
		s.content.journal = s.content.journal.filter((p) => p !== post);
		if (await persist(`“${post.title}” deleted.`)) {
			editing = null;
			draft = null;
		} else s.content.journal = before;
	}

	// ---------- Text formatting helpers ----------

	let bodyEl = $state<HTMLTextAreaElement>();
	function insertHeading() {
		if (!draft || !bodyEl) return;
		const at = bodyEl.selectionStart;
		const before = draft.body.slice(0, at).replace(/\s*$/, '');
		draft.body = `${before}${before ? '\n\n' : ''}## New heading\n\n${draft.body.slice(at).replace(/^\s*/, '')}`;
	}

	const preview = $derived(draft ? toArticle(draft) : null);
</script>

{#if draft}
	<form novalidate onsubmit={saveDraft}>
		<div class="page-head">
			<div>
				<button type="button" class="crumb" onclick={() => ((editing = null), (draft = null))}>← Journal</button>
				<h1>{editing === -1 ? 'New article' : draft.title || 'Edit article'}</h1>
			</div>
			<div class="head-actions">
				{#if editing !== -1 && draft.published}<a class="btn" href="/journal/{draft.slug}" target="_blank" rel="noopener">View ↗</a>{/if}
				<button class="btn primary" type="submit" disabled={saving}>{saving ? 'Saving…' : draft.published ? 'Save & publish' : 'Save draft'}</button>
			</div>
		</div>

		{#if error}<p class="notice error" role="alert">{error}</p>{/if}

		<div class="layout">
			<div class="main">
				<section class="panel stack">
					<div class="field">
						<label for="j-title">Title</label>
						<input id="j-title" bind:value={draft.title} aria-invalid={!!errors.title} />
						{#if errors.title}<p class="error-text">{errors.title}</p>{/if}
					</div>
					<div class="field">
						<label for="j-excerpt">Short summary</label>
						<textarea id="j-excerpt" rows="2" bind:value={draft.excerpt}></textarea>
						<p class="hint">Shown on the Journal page and in link previews.</p>
					</div>
					<div class="field">
						<div class="label-row">
							<label for="j-body">Article</label>
							<button type="button" class="btn small" onclick={insertHeading}>+ Heading</button>
						</div>
						<textarea id="j-body" rows="18" bind:this={bodyEl} bind:value={draft.body} aria-invalid={!!errors.body}></textarea>
						{#if errors.body}<p class="error-text">{errors.body}</p>{:else}<p class="hint">Leave an empty line between paragraphs. A line starting with <code>##</code> becomes a heading. About {preview?.readMinutes ?? 1} min read.</p>{/if}
					</div>
				</section>

				<section class="panel stack">
					<h2>Products to shop</h2>
					<p class="hint">Shown under the article.</p>
					<div class="picks">
						{#each [0, 1, 2, 3] as i (i)}
							<ProductPicker
								slot={i + 1}
								value={draft.shop[i] ?? ''}
								{products}
								taken={draft.shop.filter((id, j) => id && j !== i)}
								onchange={(id) => {
									const next = [...draft!.shop];
									while (next.length < 4) next.push('');
									next[i] = id;
									draft!.shop = next;
								}}
							/>
						{/each}
					</div>
				</section>
			</div>

			<aside class="side">
				<section class="panel stack">
					<h2>Publish</h2>
					<label class="check">
						<input type="checkbox" bind:checked={draft.published} />
						<span>Show on the Journal <small>Untick to keep it as a draft.</small></span>
					</label>
					<div class="field"><label for="j-date">Date</label><input id="j-date" type="date" bind:value={draft.date} /></div>
					<div class="field">
						<label for="j-cat">Topic</label>
						<input id="j-cat" list="j-cats" bind:value={draft.category} />
						<datalist id="j-cats">{#each categories as c (c)}<option value={c}></option>{/each}</datalist>
						<p class="hint">Readers can filter the Journal by topic.</p>
					</div>
					<div class="field">
						<label for="j-slug">Web address</label>
						<div class="slug"><span>/journal/</span><input id="j-slug" bind:value={draft.slug} oninput={() => (slugTouched = true)} aria-invalid={!!errors.slug} /></div>
						{#if errors.slug}<p class="error-text">{errors.slug}</p>{/if}
					</div>
				</section>

				<section class="panel stack">
					<h2>Cover photo</h2>
					<PhotoField value={draft.image} ratio="16 / 10" folder="journal" onchange={(u) => (draft!.image = u)} label={draft.image ? 'Change photo' : 'Upload photo'} />
					{#if errors.image}<p class="error-text">{errors.image}</p>{/if}
				</section>

				{#if editing !== -1}
					<section class="panel">
						<button type="button" class="btn danger" onclick={() => remove(s.content.journal[editing!])} disabled={saving}>Delete article</button>
					</section>
				{/if}
			</aside>
		</div>
	</form>
{:else}
	<div class="page-head">
		<div>
			<h1>Journal</h1>
			<p>Guides and stories for your customers. <a href="/journal" target="_blank" rel="noopener">View Journal ↗</a></p>
		</div>
		<button class="btn primary" onclick={create} disabled={loading}>+ New article</button>
	</div>

	{#if notice}<p class="notice" role="status">{notice}</p>{/if}
	{#if error}<p class="notice error" role="alert">{error}</p>{/if}

	{#if loading}
		<p class="muted">Loading…</p>
	{:else if !posts.length}
		<div class="panel">
			<h2>No articles yet</h2>
			<p class="muted">Write your first guide, e.g. how to care for a wig.</p>
		</div>
	{:else}
		<div class="table-wrap">
			<table>
				<thead>
					<tr><th colspan="2">Article</th><th>Topic</th><th>Date</th><th>Status</th><th><span class="sr-only">Actions</span></th></tr>
				</thead>
				<tbody>
					{#each posts as post (post.slug + post.date)}
						<tr>
							<td class="img-cell">{#if post.image}<img class="cover" src={post.image} alt="" />{/if}</td>
							<td>
								<button class="title" onclick={() => open(post)}>{post.title}</button>
								<span class="muted small">{post.excerpt}</span>
							</td>
							<td>{post.category}</td>
							<td class="nowrap">{formatDate(post.date)}</td>
							<td><span class="pill {post.published ? 'good' : 'off'}">{post.published ? 'Live' : 'Draft'}</span></td>
							<td>
								<span class="actions">
									<button class="btn small" onclick={() => open(post)}>Edit</button>
									{#if post.published}<a class="btn small" href="/journal/{post.slug}" target="_blank" rel="noopener">View</a>{/if}
								</span>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
{/if}

<style>
	.page-head a {
		color: inherit;
	}

	.crumb {
		margin-bottom: 6px;
		font-size: 14px;
		color: var(--text-muted);
	}

	.head-actions,
	.actions {
		display: flex;
		gap: 8px;
	}

	.actions {
		justify-content: flex-end;
		align-items: center;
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

	.label-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	#j-body {
		font-size: 15px;
		line-height: 1.6;
	}

	.picks {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 170px));
		gap: 14px;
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
		font-size: 14px;
		color: var(--text-muted);
	}

	.slug input {
		border: 0 !important;
		border-radius: 0 10px 10px 0 !important;
	}

	.cover {
		width: 72px;
		height: 48px;
		object-fit: cover;
		border-radius: 8px;
	}

	.img-cell {
		width: 88px;
	}

	.title {
		display: block;
		font-weight: 500;
		text-align: left;
	}

	.title:hover {
		text-decoration: underline;
	}

	.small {
		display: -webkit-box;
		font-size: 13px;
		-webkit-line-clamp: 1;
		line-clamp: 1;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.nowrap {
		white-space: nowrap;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}

	@media (max-width: 980px) {
		.layout {
			grid-template-columns: 1fr;
		}

		.picks {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
