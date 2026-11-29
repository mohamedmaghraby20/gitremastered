/**
 * lesson-view.ts
 * Decides how the lesson screen is laid out from what the student saved and the window size:
 * which folding panels are folded and whether reading mode is on. Pure logic, no screens.
 * A saved choice always wins; without one, a small window (below 1100px, docs/DESIGN.md
 * "Layout") starts in reading mode with Files and History folded.
 */

import type { LessonPanelId } from './progress';

/** Window width below which the lesson screen uses its small-window defaults. */
export const narrowWindowWidth = 1100;

/** The panels folded by default in a small window: only the terminal stays open. */
const narrowDefaultFoldedPanels: LessonPanelId[] = ['files', 'history'];

/**
 * Tells whether the window counts as small.
 * @param windowWidth - the window's inner width in pixels
 * @returns true below 1100px
 */
export function isNarrowWindow(windowWidth: number): boolean {
	return windowWidth < narrowWindowWidth;
}

/**
 * Finds the folded panels to show.
 * @param savedPanels - what the student saved, or null when they never folded anything
 * @param isNarrow - true in a small window
 * @returns the folded panels
 */
export function resolveFoldedPanels(
	savedPanels: LessonPanelId[] | null,
	isNarrow: boolean
): LessonPanelId[] {
	if (savedPanels !== null) {
		return savedPanels;
	}
	return isNarrow ? narrowDefaultFoldedPanels : [];
}

/**
 * Tells whether reading mode is on.
 * @param savedReadingMode - what the student saved, or null when they never toggled it
 * @param isNarrow - true in a small window
 * @returns true when only the lesson text is shown
 */
export function resolveReadingMode(savedReadingMode: boolean | null, isNarrow: boolean): boolean {
	return savedReadingMode ?? isNarrow;
}

/**
 * Folds or unfolds one panel.
 * @param foldedPanels - the panels folded now
 * @param panelId - the panel the student clicked
 * @returns the new list of folded panels
 */
export function togglePanel(
	foldedPanels: LessonPanelId[],
	panelId: LessonPanelId
): LessonPanelId[] {
	if (foldedPanels.includes(panelId)) {
		return foldedPanels.filter((folded) => folded !== panelId);
	}
	return [...foldedPanels, panelId];
}

/**
 * Opens one panel and folds the two others ("only this").
 * @param panelId - the panel to keep open
 * @returns the new list of folded panels
 */
export function showOnlyPanel(panelId: LessonPanelId): LessonPanelId[] {
	const allPanels: LessonPanelId[] = ['files', 'history', 'terminal'];
	return allPanels.filter((candidate) => candidate !== panelId);
}
