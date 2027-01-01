/** /robots.txt: crawl the storefront, skip private pages. Uses the address the site is served at, so a new domain needs no edit. */
import type { RequestHandler } from './$types';

export const prerender = false;

export const GET: RequestHandler = ({ url }) =>
	new Response(
		['User-agent: *', 'Disallow: /admin', 'Disallow: /checkout', 'Disallow: /account', 'Disallow: /cart', 'Disallow: /api/', '', `Sitemap: ${url.origin}/sitemap.xml`, ''].join('\n'),
		{ headers: { 'content-type': 'text/plain', 'cache-control': 'public, max-age=3600' } }
	);
