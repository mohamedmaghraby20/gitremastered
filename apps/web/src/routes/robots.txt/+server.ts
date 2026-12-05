/**
 * robots.txt (route)
 * Tells every crawler, search and AI alike, that the whole site may be read, and where the sitemap is.
 * A route instead of a static file so the address comes from links.ts.
 */

import { siteUrl } from '$lib/site/links';
import type { RequestHandler } from './$types';

export const prerender = true;

/**
 * Answers a request for /robots.txt (run once, at build time).
 * @returns the crawler rules as plain text
 */
export const GET: RequestHandler = () => {
	const text = ['User-agent: *', 'Allow: /', '', `Sitemap: ${siteUrl}/sitemap.xml`, ''].join('\n');
	return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
