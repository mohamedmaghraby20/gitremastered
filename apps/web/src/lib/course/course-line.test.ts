/**
 * course-line.test.ts
 * Checks the course line keeps every module on one row and draws one station per lesson.
 */

import { describe, expect, it } from 'vitest';
import { buildCourseLine } from './course-line.ts';

const proPathCounts = [3, 7, 5, 6, 7, 9, 7, 4, 7, 6, 4, 5, 3];

describe('buildCourseLine', () => {
	const layout = buildCourseLine(proPathCounts.map((lessonCount) => ({ lessonCount })));

	it('draws one station per lesson', () => {
		expect(layout.stations).toHaveLength(73);
	});

	it('never splits a module across two rows', () => {
		proPathCounts.forEach((_, moduleIndex) => {
			const rows = new Set(
				layout.stations
					.filter((station) => station.moduleIndex === moduleIndex)
					.map((station) => station.y)
			);
			expect(rows.size).toBe(1);
		});
	});

	it('marks the first station of each module once', () => {
		expect(layout.stations.filter((station) => station.isFirstOfModule)).toHaveLength(13);
	});

	it('keeps every station inside the drawing', () => {
		for (const station of layout.stations) {
			expect(station.x).toBeGreaterThan(0);
			expect(station.x).toBeLessThan(layout.width);
			expect(station.y).toBeLessThan(layout.height);
		}
	});
});
