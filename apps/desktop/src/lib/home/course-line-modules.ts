/**
 * course-line-modules.ts
 * Turns the chosen path (Pro or Book) into the modules the course line draws, and finds the
 * name of the last module the student finished for the title row's summary.
 * The Pro path's modules are its own; the Book path's modules are Pro Git's chapters.
 */

import { getBookPath, getLesson, getProPath } from '$lib/content/course-content';
import type { CoursePathId } from '$lib/stores/progress';
import type { CourseLineModule } from './course-line-layout';

/** The chosen path as the course line and the title row need it. */
export type ChosenPathView = { title: string; modules: CourseLineModule[] };

/**
 * Builds the title and modules of the path the student chose.
 * @param chosenPathId - "pro-path" or "book-path"
 * @returns the path's title and its modules; empty when the path file is missing
 */
export function buildChosenPathView(chosenPathId: CoursePathId): ChosenPathView {
	const bookPath = getBookPath();
	if (chosenPathId === 'book-path' && bookPath !== null) {
		return { title: bookPath.title, modules: buildBookModules(bookPath.chapters) };
	}
	const proPath = getProPath();
	if (proPath === undefined) {
		return { title: 'Pro path', modules: [] };
	}
	const modules = proPath.modules.map((pathModule) => ({
		id: pathModule.id,
		title: pathModule.title,
		lessons: toLessons(pathModule.lessonIds)
	}));
	return { title: proPath.title, modules };
}

/**
 * Finds the last module whose lessons are all finished.
 * @param modules - the path's modules, in order
 * @param finishedLessonIds - the lessons the student finished
 * @returns that module's title, or null when no module is finished yet
 */
export function findLastFinishedModuleTitle(
	modules: readonly CourseLineModule[],
	finishedLessonIds: readonly string[]
): string | null {
	let lastFinishedTitle: string | null = null;
	for (const pathModule of modules) {
		const isFinished =
			pathModule.lessons.length > 0 &&
			pathModule.lessons.every((lesson) => finishedLessonIds.includes(lesson.id));
		if (isFinished) {
			lastFinishedTitle = pathModule.title;
		}
	}
	return lastFinishedTitle;
}

/**
 * Turns Pro Git's chapters into modules. A lesson that teaches several sections appears once,
 * in the first chapter that lists it, so every station is one lesson.
 * @param chapters - the Book path's chapters
 * @returns one module per chapter that holds at least one new lesson
 */
function buildBookModules(
	chapters: NonNullable<ReturnType<typeof getBookPath>>['chapters']
): CourseLineModule[] {
	const seenLessonIds = new Set<string>();
	const modules: CourseLineModule[] = [];
	for (const chapter of chapters) {
		const newLessonIds: string[] = [];
		for (const section of chapter.sections) {
			for (const lessonId of section.lessonIds) {
				if (!seenLessonIds.has(lessonId)) {
					seenLessonIds.add(lessonId);
					newLessonIds.push(lessonId);
				}
			}
		}
		if (newLessonIds.length > 0) {
			modules.push({
				id: `chapter-${chapter.number}`,
				title: chapter.title,
				lessons: toLessons(newLessonIds)
			});
		}
	}
	return modules;
}

/**
 * Turns lesson IDs into lessons with titles, skipping unknown IDs.
 * @param lessonIds - the lessons
 * @returns each lesson's ID and title
 */
function toLessons(lessonIds: string[]): CourseLineModule['lessons'] {
	const lessons: CourseLineModule['lessons'] = [];
	for (const lessonId of lessonIds) {
		const lesson = getLesson(lessonId);
		if (lesson !== undefined) {
			lessons.push({ id: lessonId, title: lesson.title });
		}
	}
	return lessons;
}
