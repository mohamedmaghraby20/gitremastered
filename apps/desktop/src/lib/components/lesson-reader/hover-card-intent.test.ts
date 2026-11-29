/**
 * hover-card-intent.test.ts
 * Tests for the timing of hover cards: open after a 400ms pause every time, close 100ms after
 * the pointer leaves (docs/DESIGN.md, "Hover cards").
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createHoverIntent } from './hover-card-intent';

describe('createHoverIntent', () => {
	let openedTargets: string[];
	let closedCount: number;
	let intent: ReturnType<typeof createHoverIntent<string>>;

	beforeEach(() => {
		vi.useFakeTimers();
		openedTargets = [];
		closedCount = 0;
		intent = createHoverIntent<string>({
			onOpen: (target) => openedTargets.push(target),
			onClose: () => (closedCount += 1)
		});
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('does not open before the 400ms pause is over', () => {
		intent.requestOpen('branch');
		vi.advanceTimersByTime(399);
		expect(openedTargets).toEqual([]);
	});

	it('opens after the 400ms pause', () => {
		intent.requestOpen('branch');
		vi.advanceTimersByTime(400);
		expect(openedTargets).toEqual(['branch']);
	});

	it('never opens when the pointer leaves before the pause is over', () => {
		intent.requestOpen('branch');
		vi.advanceTimersByTime(200);
		intent.requestClose();
		vi.advanceTimersByTime(1000);
		expect(openedTargets).toEqual([]);
	});

	it('closes 100ms after the pointer leaves', () => {
		intent.requestOpen('branch');
		vi.advanceTimersByTime(400);
		intent.requestClose();
		vi.advanceTimersByTime(99);
		expect(closedCount).toBe(0);
		vi.advanceTimersByTime(1);
		expect(closedCount).toBe(1);
	});

	it('keeps the card when the pointer comes back to the same link within 100ms', () => {
		intent.requestOpen('branch');
		vi.advanceTimersByTime(400);
		intent.requestClose();
		vi.advanceTimersByTime(50);
		intent.requestOpen('branch');
		vi.advanceTimersByTime(1000);
		expect(closedCount).toBe(0);
		expect(openedTargets).toEqual(['branch']);
	});

	it('waits the full 400ms again when moving straight from one link to the next', () => {
		intent.requestOpen('branch');
		vi.advanceTimersByTime(400);
		intent.requestClose();
		intent.requestOpen('commit');
		vi.advanceTimersByTime(399);
		expect(openedTargets).toEqual(['branch']);
		vi.advanceTimersByTime(1);
		expect(openedTargets).toEqual(['branch', 'commit']);
	});

	it('closes the first card 100ms after leaving it, before the next one opens', () => {
		intent.requestOpen('branch');
		vi.advanceTimersByTime(400);
		intent.requestClose();
		intent.requestOpen('commit');
		vi.advanceTimersByTime(100);
		expect(closedCount).toBe(1);
	});

	it('closes at once with closeNow', () => {
		intent.requestOpen('branch');
		vi.advanceTimersByTime(400);
		intent.closeNow();
		expect(closedCount).toBe(1);
	});

	it('cancels a card that has not opened yet with closeNow', () => {
		intent.requestOpen('branch');
		intent.closeNow();
		vi.advanceTimersByTime(1000);
		expect(openedTargets).toEqual([]);
		expect(closedCount).toBe(0);
	});
});
