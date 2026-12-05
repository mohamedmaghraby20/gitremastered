/**
 * course-facts.test.ts
 * Loads the real content/ folder and checks the landing page's numbers add up.
 */

import { describe, expect, it } from 'vitest';
import { buildCourseContent } from '@gitremastered/course-engine/content/load-lessons';
import { readContentFiles } from '@gitremastered/course-engine/node/read-content-files';
import { buildCourseFacts } from './course-facts.ts';
import { learnerGroups, moduleSummaries } from '../site/landing-copy.ts';

describe('buildCourseFacts', () => {
	const facts = buildCourseFacts(buildCourseContent(readContentFiles()));

	it('counts every lesson of the Pro path in its modules', () => {
		const lessonsInModules = facts.modules.reduce((total, module) => total + module.lessonCount, 0);
		expect(lessonsInModules).toBe(facts.lessonCount);
		expect(facts.moduleCount).toBe(facts.modules.length);
	});

	/**
	 * The landing copy names modules by id. A renamed id in content/paths would otherwise show
	 * "00 · NaN lessons" on the page while the build still passes.
	 */
	it('knows every module the landing copy names', () => {
		const moduleIds = facts.modules.map((module) => module.id);
		const namedIds = [
			...Object.keys(moduleSummaries),
			...learnerGroups.flatMap((group) => group.moduleIds)
		];
		for (const namedId of namedIds) {
			expect(moduleIds).toContain(namedId);
		}
		for (const moduleId of moduleIds) {
			expect(moduleSummaries).toHaveProperty(moduleId);
		}
	});

	it('finds challenges, quiz questions and reference pages', () => {
		expect(facts.challengeCount).toBeGreaterThanOrEqual(facts.lessonCount * 3);
		expect(facts.gitHubChallengeCount).toBeGreaterThan(0);
		expect(facts.quizQuestionCount).toBeGreaterThan(0);
		expect(facts.commandPageCount).toBeGreaterThan(0);
		expect(facts.glossaryTermCount).toBeGreaterThan(0);
	});
});
