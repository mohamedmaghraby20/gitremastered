/**
 * reading-mode.test.ts
 * Tests for Reading mode's pure logic: the outline, the minutes left and the reading spots.
 */

import { describe, expect, it } from 'vitest';
import {
	buildLessonOutline,
	findMinutesLeft,
	findReadProgress,
	keptSpotCount,
	rememberReadingSpot
} from './reading-mode';

describe('buildLessonOutline', () => {
	it('lists the ### headings in order, as plain text, skipping code blocks', () => {
		const markdown = [
			'Intro text.',
			'### Read `git status`',
			'Some text.',
			'```console',
			'### not a heading',
			'```',
			'### When **files** change'
		].join('\n');

		expect(buildLessonOutline(markdown)).toEqual([
			{ title: 'Read git status' },
			{ title: 'When files change' }
		]);
	});
});

describe('findReadProgress and findMinutesLeft', () => {
	it('turns the scroll position into progress and minutes left', () => {
		expect(findReadProgress(0, 2000, 1000)).toBe(0);
		expect(findReadProgress(500, 2000, 1000)).toBe(0.5);
		expect(findReadProgress(300, 800, 1000)).toBe(1);
		expect(findMinutesLeft(12, 0)).toBe(12);
		expect(findMinutesLeft(12, 0.5)).toBe(6);
		expect(findMinutesLeft(12, 0.95)).toBe(1);
		expect(findMinutesLeft(12, 1)).toBe(0);
	});
});

describe('rememberReadingSpot', () => {
	it('keeps one spot per lesson, newest last, and drops the oldest beyond the limit', () => {
		let spots = rememberReadingSpot({}, 'a', { layerId: 'mustKnow', scrollTop: 100 });
		spots = rememberReadingSpot(spots, 'b', { layerId: 'advanced', scrollTop: 40 });
		spots = rememberReadingSpot(spots, 'a', { layerId: 'mustKnow', scrollTop: 900 });
		expect(Object.keys(spots)).toEqual(['b', 'a']);
		expect(spots.a.scrollTop).toBe(900);

		for (let index = 0; index < keptSpotCount + 5; index += 1) {
			spots = rememberReadingSpot(spots, `lesson-${index}`, { layerId: 'mustKnow', scrollTop: 0 });
		}
		expect(Object.keys(spots)).toHaveLength(keptSpotCount);
		expect(spots.b).toBeUndefined();
	});
});
