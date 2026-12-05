/**
 * llms.txt (route)
 * Serves the site summary for AI answer engines, written to a static file at build time.
 */

import { buildLlmsText } from '$lib/site/llms-text';
import { loadCourseFacts } from '$lib/server/load-course-facts';
import type { RequestHandler } from './$types';

export const prerender = true;

/**
 * Answers a request for /llms.txt (run once, at build time).
 * @returns the summary as plain text
 */
export const GET: RequestHandler = () => {
	return new Response(buildLlmsText(loadCourseFacts()), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' }
	});
};
