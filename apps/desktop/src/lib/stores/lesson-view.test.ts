/**
 * lesson-view.test.ts
 * Unit tests for the lesson screen's layout choices: folded panels and reading mode.
 */

import { describe, expect, it } from 'vitest';
import {
	isNarrowWindow,
	resolveFoldedPanels,
	resolveReadingMode,
	showOnlyPanel,
	togglePanel
} from './lesson-view';

describe('lesson view', () => {
	it('uses the small-window defaults only when nothing was saved', () => {
		expect(isNarrowWindow(1099)).toBe(true);
		expect(resolveFoldedPanels(null, true)).toEqual(['files', 'history']);
		expect(resolveFoldedPanels(null, false)).toEqual([]);
		expect(resolveFoldedPanels(['terminal'], true)).toEqual(['terminal']);
		expect(resolveReadingMode(null, true)).toBe(true);
		expect(resolveReadingMode(false, true)).toBe(false);
	});

	it('folds and unfolds one panel, or keeps only one open', () => {
		expect(togglePanel([], 'files')).toEqual(['files']);
		expect(togglePanel(['files', 'history'], 'files')).toEqual(['history']);
		expect(showOnlyPanel('history')).toEqual(['files', 'terminal']);
	});
});
