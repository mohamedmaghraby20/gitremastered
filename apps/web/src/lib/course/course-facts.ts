/**
 * course-facts.ts
 * Reads the numbers and modules the landing page shows straight from the course content,
 * so the page stays true when lessons are added. Runs at build time only (it reads content/).
 */

import type { CourseContent } from '@gitremastered/course-engine/content/load-lessons';

/** One module of the Pro path, as the page shows it. */
export type ModuleFact = { id: string; title: string; lessonCount: number };

/** Everything the landing page counts. */
export type CourseFacts = {
	lessonCount: number;
	moduleCount: number;
	challengeCount: number;
	gitHubChallengeCount: number;
	quizQuestionCount: number;
	commandPageCount: number;
	glossaryTermCount: number;
	modules: ModuleFact[];
};

/**
 * Counts the course.
 * @param courseContent - the loaded course (course engine)
 * @param mainPathId - the path whose modules the page lists
 * @returns the numbers and modules
 * @throws Error when the main path is missing, so a broken build fails loudly
 */
export function buildCourseFacts(
	courseContent: CourseContent,
	mainPathId = 'pro-path'
): CourseFacts {
	const mainPath = courseContent.paths.get(mainPathId);
	if (!mainPath) {
		throw new Error(`The landing page needs content/paths/${mainPathId}.yaml`);
	}
	const lessons = [...courseContent.lessons.values()];
	const challenges = lessons.flatMap((lesson) => lesson.challenges);
	return {
		lessonCount: mainPath.modules.reduce((total, module) => total + module.lessonIds.length, 0),
		moduleCount: mainPath.modules.length,
		challengeCount: challenges.length,
		gitHubChallengeCount: challenges.filter((challenge) => challenge.github !== null).length,
		quizQuestionCount: lessons.reduce((total, lesson) => total + lesson.quiz.questions.length, 0),
		commandPageCount: courseContent.commands.size,
		glossaryTermCount: courseContent.glossary.length,
		modules: mainPath.modules.map((module) => ({
			id: module.id,
			title: module.title,
			lessonCount: module.lessonIds.length
		}))
	};
}
