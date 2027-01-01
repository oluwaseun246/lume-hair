<!-- A photo with "Change photo" (uploads to Supabase storage) and "Use original". -->
<script lang="ts">
	import { admin } from '#lib/admin.svelte.ts';

	type Props = {
		value: string;
		/** Shown when no photo is uploaded. */
		fallback?: string;
		onchange: (url: string) => void;
		/** CSS aspect-ratio of the preview. */
		ratio?: string;
		folder?: string;
		label?: string;
	};
	let { value, fallback = '', onchange, ratio = '4 / 5', folder = 'pages', label = 'Change photo' }: Props = $props();

	let busy = $state(false);
	let error = $state('');

	async function upload(e: Event & { currentTarget: HTMLInputElement }) {
		const input = e.currentTarget;
		const file = input.files?.[0];
		input.value = '';
		if (!file) return;
		error = '';
		busy = true;
		try {
			onchange(await admin.uploadImage(file, folder));
		} catch (err) {
			error = (err as Error).message;
		} finally {
			busy = false;
		}
	}
</script>

<div class="photo">
	{#if value || fallback}
		<img src={value || fallback} alt="" style:aspect-ratio={ratio} />
	{:else}
		<div class="none" style:aspect-ratio={ratio}>No photo</div>
	{/if}
	<div class="actions">
		<label class="btn small">
			<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onchange={upload} />
			{busy ? 'Uploading…' : label}
		</label>
		{#if value}
			<button type="button" class="btn small" onclick={() => onchange('')}>{fallback ? 'Use original' : 'Remove'}</button>
		{/if}
	</div>
	{#if error}<p class="error-text">{error}</p>{/if}
</div>

<style>
	.photo {
		display: grid;
		align-content: start;
		gap: 8px;
	}

	img,
	.none {
		width: 100%;
		object-fit: cover;
		border-radius: 12px;
		background: #f3f1ee;
	}

	.none {
		display: grid;
		place-items: center;
		border: 2px dashed #dcd8d3;
		color: var(--text-muted);
		font-size: 14px;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	label {
		cursor: pointer;
	}

	label:focus-within {
		box-shadow: 0 0 0 3px rgba(17, 16, 19, 0.15);
	}

	input[type='file'] {
		position: absolute;
		width: 1px;
		height: 1px;
		opacity: 0;
	}
</style>
