/**
 * metro-track.test.ts
 * Tests for the metro-style track: straight inside a row, bend near the parent when a branch
 * starts, bend near the child when it merges back.
 */

import { describe, expect, it } from 'vitest';
import { buildMetroPath } from './metro-track';

/**
 * Lists the numbers in a path, to compare corner positions.
 * @param path - SVG path data
 * @returns every number in order
 */
function numbersIn(path: string): number[] {
	return (path.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
}

describe('buildMetroPath', () => {
	it('draws a straight line inside one row', () => {
		expect(buildMetroPath(10, 50, 90, 50)).toBe('M10 50 H90');
	});

	it('bends right after the parent when a branch goes down to its own row', () => {
		const path = buildMetroPath(0, 0, 200, 72);
		expect(path.startsWith('M0 0')).toBe(true);
		expect(path).toContain('Q4 0');
		expect(path).toContain('Q76 72');
		expect(path.endsWith('L200 72')).toBe(true);
	});

	it('runs along the row first and bends up just before a merge commit', () => {
		const path = buildMetroPath(0, 72, 200, 0);
		expect(path).toContain('Q124 72');
		expect(path).toContain('Q196 0');
		expect(path.endsWith('L200 0')).toBe(true);
	});

	it('uses a steeper slant when the stations sit close together', () => {
		const path = buildMetroPath(0, 0, 40, 72);
		const numbers = numbersIn(path);
		expect(numbers[numbers.length - 2]).toBe(40);
		expect(path).toContain('Q36 72');
	});

	it('falls back to one straight line when there is no room to bend', () => {
		expect(buildMetroPath(0, 0, 6, 72)).toBe('M0 0 L6 72');
	});
});
