/**
 * load-course-facts.ts
 * Reads content/ through the course engine and counts the course. Runs at build time only,
 * shared by the landing page and the llms.txt file so both always match the course.
 */

import { resolve } from 'node:path';
import { buildCourseContent } from '@gitremastered/course-engine/content/load-lessons';
import { readContentFiles } from '@gitremastered/course-engine/node/read-content-files';
import { buildCourseFacts, type CourseFacts } from '$lib/course/course-facts';

/**
 * The repository's content/ folder. The build runs inside apps/web, so it is two folders up.
 * (The engine's own default path is relative to its source file, which moves once Vite bundles it.)
 */
const contentFolderPath = resolve(process.cwd(), '../../content');

/**
 * Loads the course and counts it.
 * @returns the numbers and modules the website shows
 */
export function loadCourseFacts(): CourseFacts {
	const courseContent = buildCourseContent(readContentFiles(contentFolderPath));
	return buildCourseFacts(courseContent);
}
