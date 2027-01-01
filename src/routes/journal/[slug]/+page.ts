import { error } from '@sveltejs/kit';
import { publishedArticles } from '#lib/data/journal.ts';
import { mergeSettings } from '#lib/site.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	const { catalog, settings } = await parent();
	const articles = publishedArticles(mergeSettings(settings).content.journal);
	const article = articles.find((a) => a.slug === params.slug);
	if (!article) error(404, 'Article not found');

	return {
		article,
		products: article.shop.map((id) => catalog.find((p) => p.id === id)).filter((p) => p != null),
		more: articles.filter((a) => a.slug !== article.slug).slice(0, 3),
		og: { title: article.title, description: article.excerpt, image: article.image, type: 'article' }
	};
};
