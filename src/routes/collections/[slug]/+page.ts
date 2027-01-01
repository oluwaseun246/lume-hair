import { error } from '@sveltejs/kit';
import { collections } from '#lib/data/catalog.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	const { catalog } = await parent();
	const collection = collections.find((c) => c.id === params.slug);
	if (!collection) error(404, 'Collection not found');

	return {
		collection,
		products: catalog.filter((p) => p.texture === collection.id),
		others: collections.filter((c) => c.id !== collection.id)
	};
};
