/**
 * Security headers on every page and API response.
 * - No other site may show these pages in a frame (stops "clickjacking" of the admin and checkout).
 * - Full addresses aren't leaked to other sites in the Referer header.
 * - The browser never offers camera, microphone or location to the site.
 */
import type { Handle } from '@sveltejs/kit/hooks';

export const securityHeaders: Record<string, string> = {
	'Content-Security-Policy': "frame-ancestors 'none'",
	'X-Frame-Options': 'DENY',
	'Referrer-Policy': 'strict-origin-when-cross-origin',
	'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
	'X-Content-Type-Options': 'nosniff'
};

export const handle: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	for (const [name, value] of Object.entries(securityHeaders)) {
		if (!response.headers.has(name)) response.headers.set(name, value);
	}
	return response;
};
