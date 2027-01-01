import { error } from '@sveltejs/kit';
import { articles } from '#lib/data/journal.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	const { catalog } = await parent();
	const article = articles.find((a) => a.slug === params.slug);
	if (!article) error(404, 'Article not found');

	return {
		article,
		products: (article.shop ?? [])
			.map((id) => catalog.find((p) => p.id === id))
			.filter((p) => p != null),
		more: articles.filter((a) => a.slug !== article.slug).slice(0, 3)
	};
};
