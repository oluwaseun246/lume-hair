<script lang="ts">
	import { admin } from '#lib/admin.svelte.ts';
	import { siteDefaults, applySettings, mergeSettings, type SiteSettings } from '#lib/site.ts';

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

	const socials = [
		['instagram', 'Instagram'],
		['facebook', 'Facebook'],
		['tiktok', 'TikTok'],
		['x', 'X (Twitter)']
	] as const;

	async function save(e: SubmitEvent) {
		e.preventDefault();
		error = '';
		saved = false;
		if (!s.name.trim()) {
			error = 'The store needs a name.';
			return;
		}
		saving = true;
		try {
			// Phone number to dial: digits (and a leading +) from what's shown.
			s.contact.phoneDial = s.contact.phone.replace(/(?!^\+)[^\d]/g, '');
			s.policies.returnDays = Math.max(0, Math.round(Number(s.policies.returnDays) || 0));
			s.shop.promoCodes = s.shop.promoCodes
				.map((p) => ({ code: p.code.trim().toUpperCase().replace(/\s+/g, ''), percent: Math.min(100, Math.max(0, Math.round(Number(p.percent) || 0))) }))
				.filter((p) => p.code && p.percent);
			for (const k of ['freeShippingOver', 'standard', 'express', 'international'] as const) s.shop[k] = Math.max(0, Number(s.shop[k]) || 0);
			await admin.saveSettings($state.snapshot(s));
			applySettings($state.snapshot(s));
			saved = true;
		} catch (err) {
			error = (err as Error).message;
		} finally {
			saving = false;
		}
	}

	/** Resets only what this page edits (homepage, pages and journal are kept). */
	function reset() {
		if (!confirm('Put the store details, shipping, discount codes and demo notice back to the original values? You still need to click Save.')) return;
		const d = structuredClone(siteDefaults);
		s = { ...s, name: d.name, shortName: d.shortName, tagline: d.tagline, description: d.description, contact: d.contact, social: d.social, policies: d.policies, demo: d.demo, shop: d.shop };
	}
</script>

<form novalidate onsubmit={save} oninput={() => (saved = false)}>
	<div class="page-head">
		<div>
			<h1>Settings</h1>
			<p>Store details shown across the website.</p>
		</div>
		<button class="btn primary" type="submit" disabled={saving || loading}>{saving ? 'Saving…' : 'Save settings'}</button>
	</div>

	{#if error}<p class="notice error" role="alert">{error}</p>{/if}
	{#if saved}<p class="notice" role="status">Saved. The store shows the new details on the next page load.</p>{/if}

	{#if loading}
		<p class="muted">Loading settings…</p>
	{:else}
		<section class="panel stack">
			<h2>Store</h2>
			<div class="grid-2">
				<div class="field">
					<label for="st-name">Store name</label>
					<input id="st-name" bind:value={s.name} />
					<p class="hint">Page titles, footer, emails and Stripe receipts.</p>
				</div>
				<div class="field">
					<label for="st-short">Short name</label>
					<input id="st-short" bind:value={s.shortName} />
					<p class="hint">Used in casual copy, e.g. “New to Lumé?”.</p>
				</div>
			</div>
			<div class="field">
				<label for="st-tag">Tagline</label>
				<input id="st-tag" bind:value={s.tagline} />
				<p class="hint">Shown in the browser tab on the homepage.</p>
			</div>
			<div class="field">
				<label for="st-desc">Short description</label>
				<textarea id="st-desc" rows="2" bind:value={s.description}></textarea>
				<p class="hint">One sentence for search engines and link previews.</p>
			</div>
		</section>

		<section class="panel stack">
			<h2>Contact</h2>
			<div class="grid-2">
				<div class="field">
					<label for="st-email">Email</label>
					<input id="st-email" type="email" bind:value={s.contact.email} />
				</div>
				<div class="field">
					<label for="st-email-note">Email note</label>
					<input id="st-email-note" bind:value={s.contact.emailNote} placeholder="We reply within 24 hours" />
				</div>
				<div class="field">
					<label for="st-phone">Phone / WhatsApp</label>
					<input id="st-phone" type="tel" bind:value={s.contact.phone} placeholder="+1 (555) 014-2290" />
					<p class="hint">Include the country code.</p>
				</div>
				<div class="field">
					<label for="st-phone-note">Opening hours</label>
					<input id="st-phone-note" bind:value={s.contact.phoneNote} placeholder="Mon–Fri, 9am – 6pm" />
				</div>
			</div>
		</section>

		<section class="panel stack">
			<h2>Social media</h2>
			<p class="hint">Leave a link empty to hide that network.</p>
			{#each socials as [key, label] (key)}
				<div class="social">
					<span class="label">{label}</span>
					<input aria-label="{label} handle" bind:value={s.social[key].handle} placeholder="@yourstore" />
					<input aria-label="{label} link" type="url" bind:value={s.social[key].url} placeholder="https://…" />
				</div>
			{/each}
		</section>

		<section class="panel stack">
			<h2>Policies</h2>
			<div class="grid-2">
				<div class="field">
					<label for="st-returns">Returns window (days)</label>
					<input id="st-returns" type="number" min="0" step="1" bind:value={s.policies.returnDays} />
					<p class="hint">Used on product pages, Support, Contact FAQ and Terms.</p>
				</div>
				<div class="field">
					<label for="st-dispatch">Dispatch time (business days)</label>
					<input id="st-dispatch" bind:value={s.policies.dispatchDays} placeholder="1–2" />
				</div>
			</div>
		</section>

		<section class="panel stack">
			<h2>Shipping</h2>
			<p class="hint">Checkout charges exactly these amounts (USD).</p>
			<div class="grid-2">
				<div class="field">
					<label for="sh-country">Home country</label>
					<input id="sh-country" bind:value={s.shop.domesticCountry} />
					<p class="hint">Gets Standard and Express. Every other country gets International. Must match the country name at checkout.</p>
				</div>
				<div class="field">
					<label for="sh-free">Free Standard shipping on orders over ($)</label>
					<input id="sh-free" type="number" min="0" step="1" bind:value={s.shop.freeShippingOver} />
					<p class="hint">0 turns free shipping off.</p>
				</div>
				<div class="field">
					<label for="sh-std">Standard ($)</label>
					<input id="sh-std" type="number" min="0" step="0.01" bind:value={s.shop.standard} />
				</div>
				<div class="field">
					<label for="sh-exp">Express ($)</label>
					<input id="sh-exp" type="number" min="0" step="0.01" bind:value={s.shop.express} />
				</div>
				<div class="field">
					<label for="sh-int">International ($)</label>
					<input id="sh-int" type="number" min="0" step="0.01" bind:value={s.shop.international} />
				</div>
			</div>
		</section>

		<section class="panel stack">
			<h2>Discount codes</h2>
			<p class="hint">Customers type these at checkout. Each takes a percentage off the products (not shipping).</p>
			{#each s.shop.promoCodes as code, i (i)}
				<div class="code-row">
					<input aria-label="Code {i + 1}" placeholder="e.g. SUMMER15" bind:value={code.code} class="code" />
					<span class="pct"><input aria-label="Percent off for code {i + 1}" type="number" min="1" max="100" step="1" bind:value={code.percent} /> % off</span>
					<button type="button" class="btn small" onclick={() => s.shop.promoCodes.splice(i, 1)}>Remove</button>
				</div>
			{:else}
				<p class="muted">No discount codes.</p>
			{/each}
			<button type="button" class="btn small add" onclick={() => s.shop.promoCodes.push({ code: '', percent: 10 })}>+ Add code</button>
		</section>

		<section class="panel stack">
			<h2>Demo notice</h2>
			<label class="check">
				<input type="checkbox" bind:checked={s.demo.enabled} />
				<span>Show the demo notice <small>A strip at the bottom of every page. Turn it off when the store is real.</small></span>
			</label>
			<div class="field">
				<label for="st-demo">Notice text</label>
				<textarea id="st-demo" rows="2" bind:value={s.demo.text}></textarea>
			</div>
		</section>

		<div class="foot">
			<button class="btn" type="button" onclick={reset}>Reset to defaults</button>
			<button class="btn primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save settings'}</button>
		</div>
	{/if}
</form>

<style>
	.social {
		display: grid;
		grid-template-columns: 120px minmax(0, 1fr) minmax(0, 2fr);
		gap: 12px;
		align-items: center;
	}

	.code-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 10px;
	}

	.code-row .code {
		flex: 0 1 280px;
		min-width: 160px;
		font-family: ui-monospace, monospace;
		text-transform: uppercase;
	}

	.pct {
		display: flex;
		align-items: center;
		gap: 6px;
		color: var(--text-muted);
		font-size: 14px;
		white-space: nowrap;
	}

	.pct input {
		width: 80px;
	}

	.add {
		justify-self: start;
	}

	.foot {
		display: flex;
		justify-content: space-between;
		margin-top: 20px;
	}

	@media (max-width: 640px) {
		.social {
			grid-template-columns: 1fr;
			gap: 6px;
		}
	}
</style>
