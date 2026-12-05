/**
 * sitemap.xml (route)
 * Lists the pages search engines should index. Today that is only the landing page;
 * add a <url> per page when the course comes to the web.
 */

import { homeUrl } from '$lib/site/search-data';
import type { RequestHandler } from './$types';

export const prerender = true;

/**
 * Answers a request for /sitemap.xml (run once, at build time).
 * @returns the page list as XML
 */
export const GET: RequestHandler = () => {
	const xml = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		`\t<url><loc>${homeUrl}</loc></url>`,
		'</urlset>',
		''
	].join('\n');
	return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
