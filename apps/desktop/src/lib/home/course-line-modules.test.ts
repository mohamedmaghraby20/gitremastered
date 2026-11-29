/**
 * course-line-modules.test.ts
 * Tests for the modules the course line draws, from the real course content, and for the
 * "<module> finished" note in the title row.
 */

import { describe, expect, it } from 'vitest';
import { countCourseLessons } from '$lib/course-map/course-map-data';
import type { CourseLineModule } from './course-line-layout';
import { buildChosenPathView, findLastFinishedModuleTitle } from './course-line-modules';

describe('buildChosenPathView', () => {
	it('lists every lesson of the course on the Pro path', () => {
		const view = buildChosenPathView('pro-path');

		const lessonCount = view.modules.reduce(
			(total, pathModule) => total + pathModule.lessons.length,
			0
		);
		expect(view.title).toBe('Pro path');
		expect(view.modules[0].title).toBe('Orientation');
		expect(lessonCount).toBe(countCourseLessons());
	});

	it('shows each lesson once on the Book path, chapter by chapter', () => {
		const view = buildChosenPathView('book-path');

		const lessonIds = view.modules.flatMap((pathModule) =>
			pathModule.lessons.map((lesson) => lesson.id)
		);
		expect(view.title).toBe('Book path');
		expect(new Set(lessonIds).size).toBe(lessonIds.length);
	});
});

describe('findLastFinishedModuleTitle', () => {
	const modules: CourseLineModule[] = [
		{ id: 'a', title: 'Orientation', lessons: [{ id: 'a1', title: 'One' }] },
		{
			id: 'b',
			title: 'Daily loop',
			lessons: [
				{ id: 'b1', title: 'Two' },
				{ id: 'b2', title: 'Three' }
			]
		}
	];

	it('gives null when no module is finished', () => {
		expect(findLastFinishedModuleTitle(modules, ['b1'])).toBeNull();
	});

	it('names the last module whose lessons are all finished', () => {
		expect(findLastFinishedModuleTitle(modules, ['a1', 'b1'])).toBe('Orientation');
		expect(findLastFinishedModuleTitle(modules, ['a1', 'b1', 'b2'])).toBe('Daily loop');
	});
});
