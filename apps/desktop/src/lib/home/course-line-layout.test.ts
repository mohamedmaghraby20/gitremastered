/**
 * course-line-layout.test.ts
 * Tests for the course line's geometry: rows that break only between modules, stations that
 * zigzag, the done part of the track, the HEAD spot and the trimmed module names.
 */

import { describe, expect, it } from 'vitest';
import {
	computeCourseLineLayout,
	truncateModuleName,
	type CourseLineModule
} from './course-line-layout';

/**
 * Builds a module with the given number of lessons, named "<id>-1", "<id>-2" and so on.
 * @param id - the module's ID, also its title
 * @param lessonCount - how many lessons it holds
 * @returns the module
 */
function moduleWith(id: string, lessonCount: number): CourseLineModule {
	const lessons = Array.from({ length: lessonCount }, (_, index) => ({
		id: `${id}-${index + 1}`,
		title: `Lesson ${id} ${index + 1}`
	}));
	return { id, title: id, lessons };
}

describe('computeCourseLineLayout', () => {
	it('draws one station per lesson, numbered in course order', () => {
		const layout = computeCourseLineLayout([moduleWith('a', 3), moduleWith('b', 2)], [], null);

		expect(layout.stations.map((station) => station.number)).toEqual([
			'01',
			'02',
			'03',
			'04',
			'05'
		]);
		expect(layout.stations.every((station) => station.state === 'todo')).toBe(true);
	});

	it('breaks rows only between modules and zigzags the direction', () => {
		const modules = [moduleWith('a', 20), moduleWith('b', 20), moduleWith('c', 5)];

		const layout = computeCourseLineLayout(modules, [], null);

		const rowOfModule = (moduleId: string): number[] =>
			layout.stations
				.filter((station) => station.id.startsWith(`${moduleId}-`))
				.map((station) => station.y);
		expect(new Set(rowOfModule('a')).size).toBe(1);
		expect(new Set(rowOfModule('b')).size).toBe(1);
		expect(rowOfModule('b')[0]).toBeGreaterThan(rowOfModule('a')[0]);
		const firstRow = layout.stations.filter((station) => station.y === rowOfModule('a')[0]);
		const secondRow = layout.stations.filter((station) => station.y === rowOfModule('b')[0]);
		expect(firstRow[1].x).toBeGreaterThan(firstRow[0].x);
		expect(secondRow[1].x).toBeLessThan(secondRow[0].x);
	});

	it('marks finished lessons done and the current lesson current, with HEAD on it', () => {
		const layout = computeCourseLineLayout([moduleWith('a', 4)], ['a-1', 'a-2'], 'a-3');

		expect(layout.stations.map((station) => station.state)).toEqual([
			'done',
			'done',
			'current',
			'todo'
		]);
		expect(layout.head).toEqual({ x: layout.stations[2].x, y: layout.stations[2].y });
		expect(layout.doneTrackPath).not.toBeNull();
	});

	it('shows the current lesson as current even when it is finished', () => {
		const layout = computeCourseLineLayout([moduleWith('a', 2)], ['a-1', 'a-2'], 'a-2');

		expect(layout.stations[1].state).toBe('current');
	});

	it('has no HEAD and no inked track before a lesson was opened', () => {
		const layout = computeCourseLineLayout([moduleWith('a', 3)], [], null);

		expect(layout.head).toBeNull();
		expect(layout.doneTrackPath).toBeNull();
	});

	it('keeps rows 50 units apart and the height in step with the rows', () => {
		const layout = computeCourseLineLayout(
			[moduleWith('a', 20), moduleWith('b', 20), moduleWith('c', 20)],
			[],
			null
		);

		const rowYs = [...new Set(layout.stations.map((station) => station.y))];
		expect(rowYs.length).toBeGreaterThanOrEqual(3);
		expect(rowYs[1] - rowYs[0]).toBe(50);
		expect(layout.height).toBeGreaterThan(rowYs[rowYs.length - 1]);
	});

	it('puts a module name under the first station of each module', () => {
		const layout = computeCourseLineLayout([moduleWith('a', 3), moduleWith('b', 3)], [], null);

		expect(layout.moduleLabels.map((label) => label.fullName)).toEqual(['a', 'b']);
		expect(layout.moduleLabels[0].x).toBeLessThanOrEqual(layout.stations[0].x);
	});

	it('draws one chevron per turn', () => {
		const layout = computeCourseLineLayout(
			[moduleWith('a', 20), moduleWith('b', 20), moduleWith('c', 20)],
			[],
			null
		);

		expect(layout.chevrons.length).toBe(2);
	});

	it('copes with no modules', () => {
		const layout = computeCourseLineLayout([], [], null);

		expect(layout.stations).toEqual([]);
		expect(layout.trackPath).toBe('');
	});
});

describe('truncateModuleName', () => {
	it('keeps a name that fits', () => {
		expect(truncateModuleName('Branching', 200)).toBe('Branching');
	});

	it('ends a long name with an ellipsis', () => {
		const shown = truncateModuleName('Professional GitHub and more', 60);

		expect(shown.endsWith('…')).toBe(true);
		expect(shown.length).toBeLessThan('Professional GitHub and more'.length);
	});

	it('gives just an ellipsis when there is no room', () => {
		expect(truncateModuleName('Remotes', 3)).toBe('…');
	});
});
