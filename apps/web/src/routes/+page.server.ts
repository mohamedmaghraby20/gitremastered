/**
 * +page.server.ts (landing page data)
 * Runs at build time only: hands the page the course's numbers, so the landing page always matches the course.
 */

import { loadCourseFacts } from '$lib/server/load-course-facts';
import type { PageServerLoad } from './$types';

/**
 * Gives the landing page its data (run once, at build time).
 * @returns the course facts the sections show
 */
export const load: PageServerLoad = () => {
	return { facts: loadCourseFacts() };
};
