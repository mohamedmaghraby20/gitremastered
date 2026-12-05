/**
 * tabs.ts
 * Keyboard moves for a row of tabs, as the ARIA tabs pattern expects:
 * arrow keys step through the tabs and wrap around, Home and End jump to the first and last.
 * See https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
 */

/**
 * Works out which tab a key press moves to.
 * @param key - the pressed key's name, e.g. "ArrowRight"
 * @param currentIndex - the tab that has focus
 * @param tabCount - how many tabs there are
 * @returns the index of the tab to select, or null when the key does not move between tabs
 */
export function tabIndexAfterKey(
	key: string,
	currentIndex: number,
	tabCount: number
): number | null {
	if (key === 'ArrowRight' || key === 'ArrowDown') {
		return (currentIndex + 1) % tabCount;
	}
	if (key === 'ArrowLeft' || key === 'ArrowUp') {
		return (currentIndex - 1 + tabCount) % tabCount;
	}
	if (key === 'Home') {
		return 0;
	}
	if (key === 'End') {
		return tabCount - 1;
	}
	return null;
}
