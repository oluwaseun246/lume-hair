<script lang="ts">
	import { admin } from '#lib/admin.svelte.ts';
	import { siteDefaults, applySettings, type SiteSettings } from '#lib/site.ts';

	let s = $state<SiteSettings>(structuredClone(siteDefaults));
	let loading = $state(true);
	let saving = $state(false);
	let error = $state('');
	let saved = $state(false);

	admin
		.getSettings()
		.then((saved) => {
			// Saved values over the defaults, so new fields always have something.
			const merged = structuredClone(siteDefaults);
			const deep = (t: Record<string, unknown>, src: Record<string, unknown> | undefined) => {
				for (const k of Object.keys(t)) {
					const v = src?.[k];
					if (t[k] && typeof t[k] === 'object') deep(t[k] as Record<string, unknown>, v as Record<string, unknown>);
					else if (v !== undefined && v !== null && v !== '') t[k] = v;
				}
			};
			deep(merged as unknown as Record<string, unknown>, saved as Record<string, unknown>);
			s = merged;
		})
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
			await admin.saveSettings($state.snapshot(s));
			applySettings($state.snapshot(s));
			saved = true;
		} catch (err) {
			error = (err as Error).message;
		} finally {
			saving = false;
		}
	}

	function reset() {
		if (confirm('Put every setting back to the original values? You still need to click Save.')) s = structuredClone(siteDefaults);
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
			<p class="hint">Shipping prices, the free-shipping threshold and discount codes are set in the code (src/lib/pricing.ts), because checkout uses them to calculate what Stripe charges.</p>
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
