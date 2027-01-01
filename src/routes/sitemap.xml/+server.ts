/** /sitemap.xml: every public page, so search engines can find products, collections and articles. */
import { collections } from '#lib/data/catalog.ts';
import { getProducts, getSettings } from '#lib/server/store.ts';
import { publishedArticles } from '#lib/data/journal.ts';
import { mergeSettings } from '#lib/site.ts';
import type { RequestHandler } from './$types';

const staticPages = ['', 'shop', 'collections', 'about', 'contact', 'journal', 'support', 'terms', 'privacy', 'payment-methods'];

export const GET: RequestHandler = async ({ url }) => {
	const articles = publishedArticles(mergeSettings(await getSettings()).content.journal);
	const paths = [
		...staticPages.map((p) => `/${p}`),
		...collections.map((c) => `/collections/${c.id}`),
		...(await getProducts()).products.map((p) => `/shop/${p.id}`),
		...articles.map((a) => `/journal/${a.slug}`)
	];
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `\t<url><loc>${url.origin}${p}</loc></url>`).join('\n')}
</urlset>`;
	return new Response(body, {
		headers: { 'Content-Type': 'application/xml', 'Cache-Control': 'max-age=3600' }
	});
};
