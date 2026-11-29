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

/** The panel layout the student had: which panels were folded and the History height. */
export type PanelLayout = { foldedPanels: LessonPanelId[]; historyHeight: number | null };

/** "Only this" state: the expanded panel and the layout to bring back, or nothing expanded. */
export type ExpandState = { expandedPanel: LessonPanelId; savedLayout: PanelLayout } | null;

/**
 * Presses a panel's "only this" button, which works as a toggle. The first press remembers the
 * whole layout (folded panels and the History height) and opens only that panel; a
 * second press on the same panel brings back exactly the remembered layout. Pressing another
 * panel's button while one is expanded switches to that panel and keeps the first saved layout.
 * The History height itself is never changed by expanding, so a custom terminal height is never
 * lost.
 * @param current - the layout on screen now
 * @param expandState - what is expanded now, or null
 * @param panelId - the panel whose button was pressed
 * @returns the layout to show and the new expand state
 */
export function toggleOnlyPanel(
	current: PanelLayout,
	expandState: ExpandState,
	panelId: LessonPanelId
): { layout: PanelLayout; expandState: ExpandState } {
	if (expandState !== null && expandState.expandedPanel === panelId) {
		return { layout: expandState.savedLayout, expandState: null };
	}
	const savedLayout = expandState === null ? current : expandState.savedLayout;
	return {
		layout: { foldedPanels: showOnlyPanel(panelId), historyHeight: current.historyHeight },
		expandState: { expandedPanel: panelId, savedLayout }
	};
}

/**
 * The student pushes the terminal's handle up past where it can go: the next panel above folds,
 * Files first, then History (docs/DESIGN.md principle 6: caused directly by the student's drag).
 * @param foldedPanels - the panels folded now
 * @returns the folded panels with one more folded (unchanged when both already were)
 */
export function foldPanelAboveTerminal(foldedPanels: LessonPanelId[]): LessonPanelId[] {
	if (!foldedPanels.includes('files')) {
		return [...foldedPanels, 'files'];
	}
	if (!foldedPanels.includes('history')) {
		return [...foldedPanels, 'history'];
	}
	return foldedPanels;
}

/**
 * The other way: the student pushes the handle down past where it can go, so the panels come
 * back in the opposite order, History first, then Files.
 * @param foldedPanels - the panels folded now
 * @returns the folded panels with one fewer folded (unchanged when both are already open)
 */
export function openPanelAboveTerminal(foldedPanels: LessonPanelId[]): LessonPanelId[] {
	const panelToOpen = foldedPanels.includes('history') ? 'history' : 'files';
	return foldedPanels.filter((panelId) => panelId !== panelToOpen);
}
