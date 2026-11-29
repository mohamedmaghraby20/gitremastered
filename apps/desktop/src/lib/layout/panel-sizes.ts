/**
 * panel-sizes.ts
 * The math behind the lesson screen's resize handles, as pure functions: turn a pointer
 * position into a share of the space, move a share with the arrow keys, and keep every share
 * between its limits so no panel can vanish.
 * A share is a percentage of the space the two panels split, like 45 for 45%.
 */

/** The smallest and largest share one panel may take. */
export type ShareLimits = { smallest: number; largest: number };

/** How far one arrow-key press moves a handle, in percent. */
export const keyboardStep = 2;

/** The lesson column's share of the lesson screen's width. */
export const lessonColumnLimits: ShareLimits = { smallest: 25, largest: 70 };

/** The range a saved History height (px) must fall in to be used at all. */
export const savedHistoryHeightRange: ShareLimits = { smallest: 100, largest: 4000 };

/** History's height (px, header included) before the student drags: comfortable for the map. */
export const defaultHistoryHeight = 260;

/**
 * Keeps a share between its limits.
 * @param share - any share, in percent
 * @param limits - the smallest and largest allowed
 * @returns the share, moved inside the limits if needed
 */
export function clampShare(share: number, limits: ShareLimits): number {
	return Math.min(limits.largest, Math.max(limits.smallest, share));
}

/**
 * Turns the pointer's position into the share of the first panel (left or top).
 * @param pointerPosition - the pointer's x (or y) in pixels
 * @param spaceStart - where the shared space starts, in pixels
 * @param spaceSize - the shared space's width (or height), in pixels
 * @param limits - the first panel's limits
 * @returns the first panel's share, rounded to one decimal, inside the limits
 */
export function shareFromPointer(
	pointerPosition: number,
	spaceStart: number,
	spaceSize: number,
	limits: ShareLimits
): number {
	if (spaceSize <= 0) {
		return limits.smallest;
	}
	const share = ((pointerPosition - spaceStart) / spaceSize) * 100;
	return clampShare(Math.round(share * 10) / 10, limits);
}

/**
 * Moves a share with the keyboard. Left / Up shrink the first panel, Right / Down grow it,
 * Home and End jump to the limits.
 * @param currentShare - the share now
 * @param key - the pressed key's name
 * @param limits - the first panel's limits
 * @returns the new share, or null when the key does not move the handle
 */
export function shareFromKey(
	currentShare: number,
	key: string,
	limits: ShareLimits
): number | null {
	if (key === 'ArrowLeft' || key === 'ArrowUp') {
		return clampShare(currentShare - keyboardStep, limits);
	}
	if (key === 'ArrowRight' || key === 'ArrowDown') {
		return clampShare(currentShare + keyboardStep, limits);
	}
	if (key === 'Home') {
		return limits.smallest;
	}
	if (key === 'End') {
		return limits.largest;
	}
	return null;
}

/**
 * History keeps at least this height (px, its header included): the commit line, the labels
 * and the zoom controls all fit with no scrollbar inside the panel.
 */
export const historyMinimumHeight = 220;

/** The terminal keeps at least this height (px): a few lines of output and the prompt. */
export const terminalMinimumHeight = 120;

/**
 * Turns two panels' minimum heights into share limits for the space they split, so a drag,
 * a key press or a window resize can never squeeze either panel below its minimum.
 * When the space is too small for both minimums, both panels get half.
 * @param spaceSize - the height the two panels share, in pixels
 * @param firstMinimum - the first panel's minimum height in pixels (History)
 * @param secondMinimum - the second panel's minimum height in pixels (Terminal)
 * @returns the first panel's smallest and largest share, in percent
 */
export function limitsForMinimumSizes(
	spaceSize: number,
	firstMinimum: number,
	secondMinimum: number
): ShareLimits {
	if (spaceSize <= firstMinimum + secondMinimum) {
		return { smallest: 50, largest: 50 };
	}
	const smallest = Math.ceil((firstMinimum / spaceSize) * 100);
	const largest = Math.floor(100 - (secondMinimum / spaceSize) * 100);
	return { smallest, largest };
}
