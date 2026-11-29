/**
 * panel-sizes.test.ts
 * Tests for the resize handles' math.
 */

import { describe, expect, it } from 'vitest';
import { clampShare, limitsForMinimumSizes, shareFromDrag, shareFromKey } from './panel-sizes';

const limits = { smallest: 25, largest: 70 };

describe('shareFromDrag', () => {
	it('grows the first panel by exactly the distance the pointer moved', () => {
		expect(shareFromDrag(300, 100, 1000)).toBe(40);
		expect(shareFromDrag(300, -100, 1000)).toBe(20);
	});

	it('reports the share asked for, even past 0 or 100, so a push can be spotted', () => {
		expect(shareFromDrag(300, -400, 1000)).toBe(-10);
	});

	it('is safe when the space has no size yet', () => {
		expect(shareFromDrag(300, 100, 0)).toBe(50);
	});
});

describe('shareFromKey', () => {
	it('moves two percent per arrow press', () => {
		expect(shareFromKey(40, 'ArrowRight', limits)).toBe(42);
		expect(shareFromKey(40, 'ArrowUp', limits)).toBe(38);
	});

	it('jumps to the limits with Home and End, and stops at them', () => {
		expect(shareFromKey(40, 'Home', limits)).toBe(25);
		expect(shareFromKey(40, 'End', limits)).toBe(70);
		expect(shareFromKey(70, 'ArrowRight', limits)).toBe(70);
	});

	it('ignores other keys', () => {
		expect(shareFromKey(40, 'Enter', limits)).toBeNull();
	});
});

describe('clampShare', () => {
	it('keeps a share inside its limits', () => {
		expect(clampShare(10, limits)).toBe(25);
		expect(clampShare(50, limits)).toBe(50);
	});
});

describe('limitsForMinimumSizes', () => {
	it('stops History at its minimum height and keeps the terminal above its own', () => {
		expect(limitsForMinimumSizes(700, 140, 120)).toEqual({ smallest: 20, largest: 82 });
	});

	it('splits a space too small for both minimums in half', () => {
		expect(limitsForMinimumSizes(200, 140, 120)).toEqual({ smallest: 50, largest: 50 });
	});
});
