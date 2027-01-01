<!--
	One homepage product slot: shows the chosen product (or an empty box); clicking it opens a
	searchable list with photos. Keyboard: ↑ ↓ to move, Enter to choose, Esc to close.
-->
<script lang="ts">
	import type { AdminProduct } from '#lib/admin.svelte.ts';
	import { money } from '#lib/components/cart/format.ts';

	type Props = {
		/** Slot number, from 1. */
		slot: number;
		value: string;
		products: AdminProduct[];
		/** Ids already used in the other slots. */
		taken: string[];
		onchange: (id: string) => void;
	};
	let { slot, value, products, taken, onchange }: Props = $props();

	const chosen = $derived(products.find((p) => p.id === value));

	let open = $state(false);
	let query = $state('');
	let active = $state(0);
	let root: HTMLDivElement;
	let search = $state<HTMLInputElement>();

	const results = $derived(
		products.filter((p) => !query.trim() || p.name.toLowerCase().includes(query.trim().toLowerCase()))
	);

	function show() {
		open = true;
		query = '';
		active = Math.max(0, results.findIndex((p) => p.id === value));
		queueMicrotask(() => search?.focus());
	}

	function choose(p: AdminProduct) {
		if (taken.includes(p.id)) return;
		onchange(p.id);
		open = false;
	}

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			open = false;
			root.querySelector<HTMLButtonElement>('.slot')?.focus();
		} else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
			e.preventDefault();
			const n = results.length;
			if (!n) return;
			active = (active + (e.key === 'ArrowDown' ? 1 : -1) + n) % n;
			root.querySelector(`#pick-${slot}-${active}`)?.scrollIntoView({ block: 'nearest' });
		} else if (e.key === 'Enter') {
			e.preventDefault();
			if (results[active]) choose(results[active]);
		}
	}

	// Close when clicking anywhere else.
	$effect(() => {
		if (!open) return;
		const close = (e: PointerEvent) => {
			if (!root.contains(e.target as Node)) open = false;
		};
		document.addEventListener('pointerdown', close);
		return () => document.removeEventListener('pointerdown', close);
	});
</script>

<div class="picker" bind:this={root}>
	<button type="button" class="slot" class:filled={!!chosen} aria-haspopup="listbox" aria-expanded={open} onclick={() => (open ? (open = false) : show())}>
		{#if chosen}
			<img src={chosen.image} alt="" />
			<span class="change">Change</span>
		{:else}
			<span class="empty">
				<span class="plus" aria-hidden="true">+</span>
				Choose product {slot}
			</span>
		{/if}
	</button>

	{#if chosen}
		<div class="meta">
			<span class="name">{chosen.name}</span>
			<span class="row">
				<span class="muted">{money(chosen.price)}</span>
				<button type="button" class="remove" onclick={() => onchange('')} aria-label="Remove {chosen.name} from slot {slot}">Remove</button>
			</span>
			{#if !chosen.published}<span class="warn">Hidden on the store, so it won't show</span>{/if}
		</div>
	{/if}

	{#if open}
		<div class="pop" role="dialog" aria-label="Choose product {slot}">
			<input
				bind:this={search}
				class="search"
				type="search"
				placeholder="Search products"
				aria-label="Search products"
				aria-controls="pick-list-{slot}"
				aria-activedescendant={results[active] ? `pick-${slot}-${active}` : undefined}
				bind:value={query}
				oninput={() => (active = 0)}
				{onkeydown}
			/>
			<ul id="pick-list-{slot}" role="listbox" aria-label="Products">
				{#each results as p, i (p.id)}
					{@const used = taken.includes(p.id)}
					<li
						id="pick-{slot}-{i}"
						role="option"
						aria-selected={p.id === value}
						aria-disabled={used}
						class:active={i === active}
						class:used
						onpointerenter={() => (active = i)}
						onclick={() => choose(p)}
						onkeydown={() => {}}
					>
						<img src={p.image} alt="" width="40" height="50" />
						<span class="info">
							<span class="pname">{p.name}</span>
							<span class="muted">
								{money(p.price)}
								{#if used}· already on the homepage{:else if !p.published}· hidden{:else if !p.inStock}· sold out{/if}
							</span>
						</span>
						{#if p.id === value}<span class="tick" aria-hidden="true">✓</span>{/if}
					</li>
				{:else}
					<li class="none">{products.length ? 'No products match.' : 'No products in this category yet.'}</li>
				{/each}
			</ul>
		</div>
	{/if}
</div>

<style>
	.picker {
		position: relative;
		display: grid;
		align-content: start;
		gap: 10px;
	}

	.slot {
		position: relative;
		display: grid;
		place-items: center;
		width: 100%;
		aspect-ratio: 4 / 5;
		overflow: hidden;
		border: 2px dashed #dcd8d3;
		border-radius: 12px;
		background: #faf9f7;
		transition:
			border-color 0.2s,
			background 0.2s;
	}

	.slot:hover,
	.slot[aria-expanded='true'] {
		border-color: var(--ink);
		background: #f3f1ee;
	}

	.slot.filled {
		border: 0;
	}

	.slot img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.change {
		position: absolute;
		bottom: 10px;
		padding: 6px 14px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.94);
		font-size: 13px;
		font-weight: 500;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
		opacity: 0;
		transition: opacity 0.2s;
	}

	.slot:hover .change,
	.slot:focus-visible .change,
	.slot[aria-expanded='true'] .change {
		opacity: 1;
	}

	.empty {
		display: grid;
		justify-items: center;
		gap: 8px;
		font-size: 14px;
		color: var(--text-muted);
	}

	.plus {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		background: var(--ink);
		color: var(--lime);
		font-size: 20px;
		line-height: 1;
	}

	.meta {
		display: grid;
		gap: 2px;
		font-size: 14px;
	}

	.name {
		font-weight: 500;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.row {
		display: flex;
		justify-content: space-between;
	}

	.remove {
		font-size: 13px;
		color: var(--text-muted);
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.remove:hover {
		color: #b42318;
	}

	.warn {
		font-size: 12px;
		color: #8a5a00;
	}

	/* ---------- Dropdown ---------- */

	.pop {
		position: absolute;
		top: calc(100% - 40px);
		left: 0;
		z-index: 20;
		width: max(100%, 300px);
		padding: 8px;
		border: 1px solid #ebe7e2;
		border-radius: 14px;
		background: var(--white);
		box-shadow: 0 16px 40px rgba(17, 16, 19, 0.16);
		animation: pop 0.14s ease-out;
	}

	@keyframes pop {
		from {
			opacity: 0;
			transform: translateY(-4px);
		}
	}

	.search {
		width: 100%;
		margin-bottom: 6px;
		padding: 10px 12px;
		border: 1px solid #dcd8d3;
		border-radius: 10px;
		font: inherit;
		font-size: 14px;
	}

	.search:focus {
		border-color: var(--ink);
		outline: none;
	}

	ul {
		display: grid;
		gap: 2px;
		max-height: 300px;
		margin: 0;
		padding: 0;
		overflow-y: auto;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 40px 1fr auto;
		align-items: center;
		gap: 12px;
		padding: 6px 8px;
		border-radius: 10px;
		cursor: pointer;
	}

	li.active {
		background: #f3f1ee;
	}

	li.used {
		opacity: 0.45;
		cursor: not-allowed;
	}

	li img {
		width: 40px;
		height: 50px;
		object-fit: cover;
		border-radius: 6px;
		background: #f3f1ee;
	}

	.info {
		display: grid;
		min-width: 0;
		font-size: 14px;
	}

	.pname {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.info .muted {
		font-size: 12px;
	}

	.tick {
		color: var(--plum);
		font-weight: 600;
	}

	li.none {
		display: block;
		padding: 14px 8px;
		color: var(--text-muted);
		font-size: 14px;
		cursor: default;
	}
</style>
