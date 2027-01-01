<!--
	Texture + price filters. Rendered twice on the shop page (desktop sidebar, mobile drawer),
	so input ids come from $props.id() to stay unique.
-->
<script lang="ts">
	import { textures, careTypes, priceRanges, type TextureId, type CareTypeId, type PriceRangeId } from '#lib/data/catalog.ts';

	type Props = {
		selectedTextures: TextureId[];
		price: PriceRangeId | null;
		/** Items per texture within the current category; textures with 0 are hidden. */
		textureCounts: Record<string, number>;
		onToggleTexture: (id: TextureId) => void;
		/** Hair care types: same idea as textures. */
		selectedTypes: CareTypeId[];
		typeCounts: Record<string, number>;
		onToggleType: (id: CareTypeId) => void;
		onPrice: (id: PriceRangeId | null) => void;
	};

	let { selectedTextures, price, textureCounts, onToggleTexture, selectedTypes, typeCounts, onToggleType, onPrice }: Props = $props();

	const uid = $props.id();
	const visibleTextures = $derived(textures.filter((t) => (textureCounts[t.id] ?? 0) > 0));
	const visibleTypes = $derived(careTypes.filter((t) => (typeCounts[t.id] ?? 0) > 0));
</script>

<div class="filters">
	{#if visibleTypes.length}
		<fieldset>
			<legend>Hair care type</legend>
			{#each visibleTypes as t (t.id)}
				<label class="option" for="{uid}-c-{t.id}">
					<input
						id="{uid}-c-{t.id}"
						type="checkbox"
						checked={selectedTypes.includes(t.id)}
						onchange={() => onToggleType(t.id)}
					/>
					<span class="box" aria-hidden="true"></span>
					<span class="label">{t.label}</span>
					<span class="count">{typeCounts[t.id]}</span>
				</label>
			{/each}
		</fieldset>
	{/if}

	{#if visibleTextures.length}
		<fieldset>
			<legend>Texture</legend>
			{#each visibleTextures as t (t.id)}
				<label class="option" for="{uid}-t-{t.id}">
					<input
						id="{uid}-t-{t.id}"
						type="checkbox"
						checked={selectedTextures.includes(t.id)}
						onchange={() => onToggleTexture(t.id)}
					/>
					<span class="box" aria-hidden="true"></span>
					<span class="label">{t.label}</span>
					<span class="count">{textureCounts[t.id]}</span>
				</label>
			{/each}
		</fieldset>
	{/if}

	<fieldset>
		<legend>Price</legend>
		<label class="option" for="{uid}-p-any">
			<input
				id="{uid}-p-any"
				type="radio"
				name="{uid}-price"
				checked={price === null}
				onchange={() => onPrice(null)}
			/>
			<span class="box round" aria-hidden="true"></span>
			<span class="label">Any price</span>
		</label>
		{#each priceRanges as r (r.id)}
			<label class="option" for="{uid}-p-{r.id}">
				<input
					id="{uid}-p-{r.id}"
					type="radio"
					name="{uid}-price"
					checked={price === r.id}
					onchange={() => onPrice(r.id)}
				/>
				<span class="box round" aria-hidden="true"></span>
				<span class="label">{r.label}</span>
			</label>
		{/each}
	</fieldset>
</div>

<style>
	.filters {
		display: grid;
		gap: 32px;
		color: var(--text-dark);
	}

	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}

	legend {
		margin-bottom: 14px;
		padding: 0;
		font-family: var(--font-ui);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--text-muted);
	}

	.option {
		position: relative;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 8px 0;
		font-family: var(--font-ui);
		font-size: 15px;
		cursor: pointer;
	}

	/* Native input stays focusable/accessible; the .box draws it. */
	input {
		position: absolute;
		opacity: 0;
		width: 18px;
		height: 18px;
		margin: 0;
	}

	.box {
		flex: none;
		display: grid;
		place-items: center;
		width: 18px;
		height: 18px;
		border: 1.5px solid #c9c5c0;
		border-radius: 4px;
		transition:
			background 0.15s,
			border-color 0.15s;
	}

	.box.round {
		border-radius: 50%;
	}

	.option:hover .box {
		border-color: var(--text-dark);
	}

	input:checked + .box {
		background: var(--ink);
		border-color: var(--ink);
	}

	input:checked + .box::after {
		content: '';
		width: 8px;
		height: 4px;
		border: solid var(--lime);
		border-width: 0 0 2px 2px;
		transform: translateY(-1px) rotate(-45deg);
	}

	input:checked + .box.round::after {
		width: 6px;
		height: 6px;
		border: 0;
		border-radius: 50%;
		background: var(--lime);
		transform: none;
	}

	input:focus-visible + .box {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}

	.label {
		flex: 1;
	}

	.count {
		font-size: 13px;
		color: var(--text-muted);
	}
</style>
