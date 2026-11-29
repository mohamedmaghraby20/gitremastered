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
	toggleOnlyPanel,
	foldFilesForTerminal,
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

	it('expands one panel and restores the exact layout, keeping a custom terminal height', () => {
		const custom = { foldedPanels: ['files' as const], historyHeight: 300 };

		const expanded = toggleOnlyPanel(custom, null, 'terminal');
		expect(expanded.layout).toEqual({ foldedPanels: ['files', 'history'], historyHeight: 300 });
		expect(expanded.expandState?.expandedPanel).toBe('terminal');

		const switched = toggleOnlyPanel(expanded.layout, expanded.expandState, 'history');
		expect(switched.layout.foldedPanels).toEqual(['files', 'terminal']);

		const restored = toggleOnlyPanel(switched.layout, switched.expandState, 'history');
		expect(restored.layout).toEqual(custom);
		expect(restored.expandState).toBeNull();
	});

	it('folds Files when the terminal is dragged past the History minimum, and only Files', () => {
		expect(foldFilesForTerminal([])).toEqual(['files']);
		expect(foldFilesForTerminal(['files'])).toEqual(['files']);
		expect(foldFilesForTerminal(['history'])).toEqual(['history', 'files']);
	});
});
