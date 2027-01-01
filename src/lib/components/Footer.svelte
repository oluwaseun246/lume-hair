<script lang="ts">
	import { site } from '#lib/site.ts';
	import logo from '#lib/assets/Logo.svg';
	import { submitForm } from '#lib/forms.ts';

	const menu = [
		{ label: 'Shop', href: '/shop' },
		{ label: 'About', href: '/about' },
		{ label: 'Contact', href: '/contact' },
		{ label: 'Journal', href: '/journal' },
		{ label: 'Support', href: '/support' }
	];

	const socials = [
		{ label: 'Instagram', href: site.social.instagram.url },
		{ label: 'X / Twitter', href: site.social.x.url },
		{ label: 'Tiktok', href: site.social.tiktok.url }
	].filter((s) => s.href);

	const legal = [
		{ label: 'Terms & Conditions', href: '/terms' },
		{ label: 'Privacy Policy', href: '/privacy' },
		{ label: 'Payment Methods', href: '/payment-methods' }
	];

	const year = new Date().getFullYear();

	let email = $state('');
	let agreed = $state(false);
	let subscribed = $state(false);
	let subscribing = $state(false);
	let subscribeError = $state('');

	// Netlify Forms collects sign-ups; export them to the email tool (Mailchimp, Klaviyo…) or connect it later.
	async function subscribe(e: SubmitEvent) {
		e.preventDefault();
		subscribing = true;
		subscribeError = '';
		try {
			await submitForm('newsletter', { email: email.trim() });
			subscribed = true;
		} catch {
			subscribeError = 'Something went wrong. Please try again.';
		} finally {
			subscribing = false;
		}
	}
</script>

<footer class="footer" id="contact">
	<div class="top">
		<nav class="col" aria-labelledby="footer-menu">
			<p class="label" id="footer-menu">Menu</p>
			<ul class="big-links">
				{#each menu as link (link.label)}
					<li><a href={link.href}>{link.label}</a></li>
				{/each}
			</ul>
		</nav>

		<nav class="col" aria-labelledby="footer-socials">
			<p class="label" id="footer-socials">Socials</p>
			<ul class="big-links">
				{#each socials as link (link.label)}
					<li><a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a></li>
				{/each}
			</ul>
		</nav>

		<div class="col newsletter">
			<h2>Stay essential.</h2>
			<p class="intro">
				Join our community for hair care tips, styling inspiration, and exclusive access to new
				collections and limited releases. We respect your inbox as much as your hair, so no
				excessive emails.
			</p>

			{#if subscribed}
				<p class="thanks" role="status">Thanks for subscribing! Check your inbox to confirm.</p>
			{:else}
				<form onsubmit={subscribe}>
					<div class="field">
						<label class="sr-only" for="footer-email">Email</label>
						<input
							id="footer-email"
							type="email"
							placeholder="Email"
							autocomplete="email"
							required
							bind:value={email}
						/>
						<button type="submit" aria-label="Subscribe" disabled={subscribing}>
							<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
								<path d="M3 9h12M10.5 4.5 15 9l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
							</svg>
						</button>
					</div>
					<label class="consent">
						<input type="checkbox" required bind:checked={agreed} />
						<span>By subscribing you agree to the <a href="/privacy">Privacy Policy</a></span>
					</label>
					{#if subscribeError}<p class="thanks" role="alert">{subscribeError}</p>{/if}
				</form>
			{/if}
		</div>
	</div>

	<div class="legal">
		{#each legal as link (link.label)}
			<a href={link.href}>{link.label}</a>
		{/each}
		<p>© {year} {site.name}. All rights reserved.</p>
	</div>

	<div class="brand">
		<a href="/" aria-label="{site.name} — back to top">
			<img src={logo} alt="" width="183" height="44" loading="lazy" />
		</a>
	</div>
</footer>

<style>
	.footer {
		--line: #1a2030;
		background: #070708;
		color: var(--white);
		font-family: var(--font-ui);
	}

	/* ---------- Top: menu / socials / newsletter ---------- */

	.top {
		display: grid;
		grid-template-columns: 1fr 1fr 2fr;
		border-bottom: 1px solid var(--line);
	}

	.col {
		padding: clamp(48px, 5vw, 76px) clamp(16px, 3.4vw, 52px) clamp(56px, 6vw, 90px);
	}

	.col + .col {
		border-left: 1px solid var(--line);
	}

	.top .col:first-child {
		padding-left: var(--section-x);
	}

	.label {
		margin: 0 0 clamp(14px, 1.6vw, 22px);
		font-size: 15px;
		color: rgba(255, 255, 255, 0.78);
	}

	.big-links {
		display: flex;
		flex-direction: column;
		gap: 0;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.big-links a {
		display: inline-block;
		font-size: clamp(28px, 2.5vw, 38px);
		font-weight: 500;
		line-height: 1.25;
		letter-spacing: -0.025em;
		transition: color 0.2s, transform 0.25s var(--ease-out);
	}

	.big-links a:hover {
		color: var(--lime);
		transform: translateX(4px);
	}

	/* ---------- Newsletter ---------- */

	.newsletter {
		max-width: 100%;
	}

	.newsletter > * {
		max-width: 505px;
	}

	h2 {
		margin: 0;
		font-size: clamp(32px, 2.7vw, 40px);
		font-weight: 600;
		line-height: 1.1;
		letter-spacing: -0.035em;
	}

	.intro {
		margin: clamp(16px, 1.6vw, 24px) 0 clamp(28px, 3vw, 44px);
		font-size: clamp(15px, 1.1vw, 16.5px);
		line-height: 1.4;
		color: rgba(255, 255, 255, 0.88);
	}

	.field {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 0 0 8px 12px;
		border-bottom: 1px solid #1e2a44;
		transition: border-color 0.2s;
	}

	.field:focus-within {
		border-color: rgba(255, 255, 255, 0.6);
	}

	.field input {
		flex: 1;
		min-width: 0;
		padding: 8px 0;
		border: 0;
		outline: none;
		background: transparent;
		color: var(--white);
		font: inherit;
		font-size: 18px;
	}

	.field input::placeholder {
		color: var(--white);
		opacity: 1;
	}

	.field input:focus::placeholder {
		opacity: 0.4;
	}

	.field button {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: 8px;
		background: #dfe4dc;
		/* Dark arrow: the design's white arrow is unreadable on the pale button. */
		color: var(--ink);
		flex-shrink: 0;
		transition: background 0.2s, transform 0.2s var(--ease-out);
	}

	.field button:hover {
		background: var(--lime);
		transform: translateX(2px);
	}

	.consent {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-top: 16px;
		font-size: 14px;
		color: rgba(255, 255, 255, 0.9);
		cursor: pointer;
	}

	/* White square checkbox, as in the design. */
	.consent input {
		appearance: none;
		display: grid;
		place-items: center;
		width: 14px;
		height: 14px;
		margin: 0;
		border-radius: 3px;
		background: var(--white);
		flex-shrink: 0;
		cursor: pointer;
	}

	.consent input::after {
		content: '';
		width: 7px;
		height: 4px;
		border: solid var(--ink);
		border-width: 0 0 1.6px 1.6px;
		transform: translateY(-1px) rotate(-45deg);
		opacity: 0;
		transition: opacity 0.15s;
	}

	.consent input:checked::after {
		opacity: 1;
	}

	.consent a {
		text-decoration: underline;
		text-underline-offset: 2px;
		text-decoration-color: rgba(255, 255, 255, 0.3);
	}

	.thanks {
		margin: 0;
		padding: 14px 16px;
		border: 1px solid #1e2a44;
		border-radius: 8px;
		font-size: 15px;
	}

	/* ---------- Legal row ---------- */

	.legal {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px 32px;
		padding: 22px var(--section-x);
		border-bottom: 1px solid var(--line);
		font-size: clamp(14px, 1.05vw, 16px);
	}

	.legal p {
		margin: 0;
	}

	.legal a {
		transition: color 0.2s;
	}

	.legal a:hover {
		color: var(--lime);
	}

	/* ---------- Logo ---------- */

	.brand {
		display: flex;
		justify-content: center;
		padding: clamp(28px, 2.6vw, 38px) 16px;
	}

	.brand img {
		display: block;
		width: 183px;
		height: auto;
	}

	/* ---------- Responsive ---------- */

	@media (max-width: 960px) {
		.top {
			grid-template-columns: 1fr 1fr;
		}

		.newsletter {
			grid-column: 1 / -1;
			border-left: 0 !important;
			border-top: 1px solid var(--line);
			padding-left: var(--section-x);
		}
	}

	@media (max-width: 560px) {
		.top {
			grid-template-columns: 1fr;
		}

		.col,
		.top .col:first-child {
			padding: 40px var(--section-x);
		}

		.col + .col {
			border-left: 0;
			border-top: 1px solid var(--line);
		}

		.legal {
			flex-direction: column;
			align-items: flex-start;
		}
	}
</style>
