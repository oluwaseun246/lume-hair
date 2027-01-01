<script lang="ts">
	import { page } from '$app/state';
	import { admin, type AdminProduct } from '#lib/admin.svelte.ts';
	import ProductForm from '../ProductForm.svelte';

	let product = $state<AdminProduct | null>(null);
	let status = $state<'loading' | 'ready' | 'missing' | 'error'>('loading');
	let error = $state('');

	$effect(() => {
		const id = page.params.id ?? '';
		status = 'loading';
		admin
			.getProduct(id)
			.then((p) => {
				product = p;
				status = p ? 'ready' : 'missing';
			})
			.catch((e) => {
				error = (e as Error).message;
				status = 'error';
			});
	});
</script>

{#if status === 'loading'}
	<p class="muted">Loading product…</p>
{:else if status === 'missing'}
	<div class="panel">
		<h2>Product not found</h2>
		<p class="muted">It may have been deleted or renamed.</p>
		<a class="btn" href="/admin/products">← Back to products</a>
	</div>
{:else if status === 'error'}
	<p class="notice error" role="alert">{error}</p>
{:else if product}
	{#key product.id}
		<ProductForm {product} />
	{/key}
{/if}
