import { error } from '@sveltejs/kit';
import { collections, categories, textures, careTypes } from '#lib/data/catalog.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	const { catalog } = await parent();
	const product = catalog.find((p) => p.id === params.id);
	if (!product) error(404, 'Product not found');

	// Same texture (or hair care type) first, then same category, never the product itself.
	const related = [
		...catalog.filter((p) => p.id !== product.id && product.texture && p.texture === product.texture),
		...catalog.filter((p) => p.id !== product.id && product.careType && p.careType === product.careType),
		...catalog.filter((p) => p.id !== product.id && p.category === product.category)
	].filter((p, i, all) => all.findIndex((x) => x.id === p.id) === i);

	return {
		product,
		category: categories.find((c) => c.id === product.category)!,
		texture: textures.find((t) => t.id === product.texture) ?? null,
		careType: careTypes.find((t) => t.id === product.careType) ?? null,
		collection: collections.find((c) => c.id === product.texture) ?? null,
		related: related.slice(0, 4),
		og: { title: product.name, description: product.description, image: product.image, type: 'product' }
	};
};
