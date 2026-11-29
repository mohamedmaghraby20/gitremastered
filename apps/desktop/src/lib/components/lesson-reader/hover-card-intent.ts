/**
 * hover-card-intent.ts
 * The timing of hover cards (docs/DESIGN.md, "Hover cards"): a card opens only after the pointer
 * (or keyboard focus) rests on a link for 400ms, every time, also when moving straight from one
 * link to the next; it closes 100ms after the pointer leaves. Pure timing, no screens, so it is
 * easy to test with fake timers.
 */

/** How long the pointer must rest on a link before its card opens. */
export const openDelayInMilliseconds = 400;

/** How long a card stays after the pointer leaves its link. */
export const closeDelayInMilliseconds = 100;

/** What the caller supplies: what to do when a card opens and when it closes. */
export interface HoverIntentHandlers<Target> {
	/** Called with the link whose card should now be shown. */
	onOpen: (target: Target) => void;
	/** Called when the shown card should be hidden. */
	onClose: () => void;
}

/** The three things the caller can ask for. */
export interface HoverIntent<Target> {
	/** The pointer or focus reached a link: open its card after the pause. */
	requestOpen: (target: Target) => void;
	/** The pointer or focus left the link: cancel a waiting card, close a shown one soon. */
	requestClose: () => void;
	/** Hide everything now (Esc, a click): no waiting. */
	closeNow: () => void;
	/** The pointer moved onto the shown card: keep it open (WCAG 1.4.13, hoverable). */
	keepOpen: () => void;
}

/**
 * Creates the timing for one piece of lesson text.
 * @param handlers - what to do when a card opens and when it closes
 * @returns requestOpen, requestClose and closeNow
 */
export function createHoverIntent<Target>(
	handlers: HoverIntentHandlers<Target>
): HoverIntent<Target> {
	let openTimer: ReturnType<typeof setTimeout> | undefined;
	let closeTimer: ReturnType<typeof setTimeout> | undefined;
	let waitingTarget: Target | null = null;
	let shownTarget: Target | null = null;

	/** Stops the wait for a card that has not opened yet. */
	function cancelWaitingToOpen(): void {
		clearTimeout(openTimer);
		waitingTarget = null;
	}

	/**
	 * Asks for a card to open after the pause.
	 * @param target - the link the pointer or focus reached
	 */
	function requestOpen(target: Target): void {
		if (target === shownTarget) {
			clearTimeout(closeTimer);
			return;
		}
		if (target === waitingTarget) {
			return;
		}
		cancelWaitingToOpen();
		waitingTarget = target;
		openTimer = setTimeout(() => {
			waitingTarget = null;
			shownTarget = target;
			handlers.onOpen(target);
		}, openDelayInMilliseconds);
	}

	/** Asks for the card to go away soon, or never to appear. */
	function requestClose(): void {
		cancelWaitingToOpen();
		if (shownTarget === null) {
			return;
		}
		clearTimeout(closeTimer);
		closeTimer = setTimeout(() => {
			shownTarget = null;
			handlers.onClose();
		}, closeDelayInMilliseconds);
	}

	/** Hides the card and forgets every wait. */
	function closeNow(): void {
		cancelWaitingToOpen();
		clearTimeout(closeTimer);
		if (shownTarget !== null) {
			shownTarget = null;
			handlers.onClose();
		}
	}

	/** Cancels a waiting close, so the card stays while the pointer is on it. */
	function keepOpen(): void {
		clearTimeout(closeTimer);
	}

	return { requestOpen, requestClose, closeNow, keepOpen };
}
