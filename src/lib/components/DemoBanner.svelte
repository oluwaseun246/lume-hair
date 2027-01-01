<!--
	"Demo store" notice, pinned to the bottom of the screen. Text and on/off in /admin → Settings.
	Closing it hides it for the rest of the visit.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { site } from '#lib/site.ts';

	let closed = $state(false);
	$effect(() => {
		closed = sessionStorage.getItem('demo-banner-closed') === '1';
	});

	const show = $derived(site.demo.enabled && !closed && !page.url.pathname.startsWith('/admin'));

	function close() {
		closed = true;
		sessionStorage.setItem('demo-banner-closed', '1');
	}
</script>

{#if show}
	<aside class="demo" aria-label="Demo notice">
		<span class="tag">Demo</span>
		<p>{site.demo.text}</p>
		<button onclick={close} aria-label="Close demo notice">
			<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2 2 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" /></svg>
		</button>
	</aside>
{/if}

<style>
	.demo {
		position: fixed;
		left: 50%;
		bottom: 16px;
		z-index: 40;
		display: flex;
		align-items: center;
		gap: 12px;
		width: min(760px, calc(100% - 24px));
		padding: 10px 10px 10px 12px;
		border-radius: 14px;
		background: rgba(17, 16, 19, 0.92);
		backdrop-filter: blur(10px);
		-webkit-backdrop-filter: blur(10px);
		color: #f4f2ef;
		font-family: var(--font-ui);
		font-size: 14px;
		line-height: 1.4;
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
		transform: translateX(-50%);
	}

	.tag {
		flex: none;
		padding: 3px 10px;
		border-radius: 999px;
		background: var(--lime);
		color: var(--ink);
		font-size: 12px;
		font-weight: 600;
	}

	p {
		flex: 1;
		margin: 0;
	}

	button {
		display: grid;
		place-items: center;
		flex: none;
		width: 30px;
		height: 30px;
		border-radius: 50%;
		color: inherit;
	}

	button:hover {
		background: rgba(255, 255, 255, 0.12);
	}

	@media (max-width: 600px) {
		.demo {
			bottom: 10px;
			font-size: 13px;
		}
	}
</style>
