/**
 * navigation-history.ts
 * The app-wide Back and Forward of the top bar. It remembers every page the student visits, in
 * order, with each page's title, scroll position and (on a lesson) the reading layer, so Back
 * can return several steps and land on the same spot (docs/DESIGN.md "Layout": back and
 * forward).
 *
 * The real moving happens through the browser history (history.go), which SvelteKit turns into
 * a "popstate" navigation; this module follows along to know where the student is, to name the
 * buttons' destinations, and to put the layer and scroll position back.
 * The pure functions at the top hold the logic; the store and helpers below wire it to the app.
 */

import { writable, get, type Readable } from 'svelte/store';
import { appName } from '$lib/app-info/page-title';

/** One visited page. layerId is the lesson layer on screen, or null on other pages. */
export type HistoryEntry = {
	url: string;
	title: string;
	scrollTop: number;
	layerId: string | null;
};

/** Every visited page, and which one is on screen. */
export type NavigationHistory = { entries: HistoryEntry[]; index: number };

/** No page visited yet. */
export const emptyHistory: NavigationHistory = { entries: [], index: -1 };

/**
 * Adds a newly visited page after the one on screen; pages ahead of it (Forward) are dropped,
 * like in a browser. Visiting the page already on screen changes nothing.
 * @param history - the history so far
 * @param url - the address of the new page (path plus search)
 * @returns the new history
 */
export function recordVisit(history: NavigationHistory, url: string): NavigationHistory {
	const currentEntry = history.entries[history.index];
	if (currentEntry?.url === url) {
		return history;
	}
	const keptEntries = history.entries.slice(0, history.index + 1);
	const newEntry: HistoryEntry = { url, title: '', scrollTop: 0, layerId: null };
	return { entries: [...keptEntries, newEntry], index: keptEntries.length };
}

/**
 * Swaps the address of the page on screen, for a navigation that replaced the browser's entry
 * instead of adding one (like typing in the search box). With no page yet, it records a visit.
 * @param history - the history so far
 * @param url - the new address of the page on screen
 * @returns the new history
 */
export function replaceCurrentUrl(history: NavigationHistory, url: string): NavigationHistory {
	if (history.entries[history.index] === undefined) {
		return recordVisit(history, url);
	}
	return updateCurrentEntry(history, { url });
}

/**
 * Moves the "on screen" mark by some steps, staying inside the list.
 * @param history - the history so far
 * @param steps - negative for Back, positive for Forward
 * @returns the new history
 */
export function moveBy(history: NavigationHistory, steps: number): NavigationHistory {
	const lastIndex = history.entries.length - 1;
	const newIndex = Math.min(Math.max(history.index + steps, 0), lastIndex);
	return { ...history, index: newIndex };
}

/**
 * Changes some fields of the page on screen.
 * @param history - the history so far
 * @param changes - the new address, title, scroll position and/or layer
 * @returns the new history
 */
export function updateCurrentEntry(
	history: NavigationHistory,
	changes: Partial<HistoryEntry>
): NavigationHistory {
	const currentEntry = history.entries[history.index];
	if (currentEntry === undefined) {
		return history;
	}
	const entries = [...history.entries];
	entries[history.index] = { ...currentEntry, ...changes };
	return { ...history, entries };
}

/**
 * Finds the page one step back or forward.
 * @param history - the history so far
 * @param steps - -1 for Back, 1 for Forward
 * @returns that page, or null at either end
 */
export function findNeighbour(history: NavigationHistory, steps: number): HistoryEntry | null {
	return history.entries[history.index + steps] ?? null;
}

/**
 * Turns a window title like "Course map · GitRemastered" into the page's own name.
 * @param windowTitle - the document title
 * @returns "Course map", or "Home" for the bare app name
 */
export function readPageName(windowTitle: string): string {
	const suffix = ` · ${appName}`;
	if (windowTitle.endsWith(suffix)) {
		return windowTitle.slice(0, -suffix.length);
	}
	return windowTitle === appName || windowTitle === '' ? 'Home' : windowTitle;
}

const historyStore = writable<NavigationHistory>(emptyHistory);

/** The history, for the top bar's buttons. */
export const navigationHistory: Readable<NavigationHistory> = historyStore;

/** The scrolling areas that want their position remembered; the newest one counts. */
const scrollAreas: HTMLElement[] = [];

/** Something on the page with a layer to remember and restore (the lesson reader). */
export type LayerKeeper = { read: () => string; restore: (layerId: string) => void };

/** The layer keepers on screen; the newest one counts. */
const layerKeepers: LayerKeeper[] = [];

/** A scroll position waiting for its page to finish drawing, or null. */
let scrollToRestore: number | null = null;

/**
 * Where a new visit should start instead of the top, or null: the lesson reader registers one
 * to return to the student's reading spot (it may also switch the layer). Back and Forward
 * never use it; they restore their own remembered spot.
 */
let newVisitStart: (() => number | null) | null = null;

/** True when the next navigation replaces the browser's entry instead of adding one. */
let isNextNavigationReplace = false;

/**
 * Removes one element from a list, if it is there.
 * @param list - the list to change
 * @param item - the element to remove (its last copy)
 */
function removeLast<Item>(list: Item[], item: Item): void {
	const position = list.lastIndexOf(item);
	if (position !== -1) {
		list.splice(position, 1);
	}
}

/**
 * Registers the element that scrolls the page on screen (the layout's main area, or the
 * lesson column on a lesson page). Call the returned function when the element goes away.
 * @param element - the scrolling element
 * @returns a function that unregisters it
 */
export function registerScrollArea(element: HTMLElement): () => void {
	scrollAreas.push(element);
	restorePendingScroll();
	return () => removeLast(scrollAreas, element);
}

/**
 * Registers the lesson reader's layer, so Back reopens the layer the student was reading.
 * Call the returned function when the reader goes away.
 * @param keeper - reads the layer on screen and switches to a remembered one
 * @returns a function that unregisters it
 */
export function registerLayerKeeper(keeper: LayerKeeper): () => void {
	layerKeepers.push(keeper);
	return () => removeLast(layerKeepers, keeper);
}

/**
 * Registers where a new visit to this page should start (the lesson's reading spot). Call the
 * returned function when the page goes away.
 * @param findStart - returns the scroll position to start at, or null for the top
 * @returns a function that unregisters it
 */
export function registerNewVisitStart(findStart: () => number | null): () => void {
	newVisitStart = findStart;
	return () => {
		if (newVisitStart === findStart) {
			newVisitStart = null;
		}
	};
}

/**
 * Says that the next navigation replaces the page's address instead of visiting a new page
 * (call it just before goto(..., { replaceState: true })).
 */
export function markNextNavigationAsReplace(): void {
	isNextNavigationReplace = true;
}

/**
 * Reads where the page on screen is scrolled to, and its layer, just before leaving it.
 */
export function rememberScrollPosition(): void {
	const scrollArea = scrollAreas.at(-1);
	const layerKeeper = layerKeepers.at(-1);
	historyStore.update((history) =>
		updateCurrentEntry(history, {
			...(scrollArea === undefined ? {} : { scrollTop: scrollArea.scrollTop }),
			layerId: layerKeeper === undefined ? null : layerKeeper.read()
		})
	);
}

/**
 * Follows a finished navigation: a replaced address, a new visit (which starts at the top, or at
 * the spot the page registered with registerNewVisitStart), or
 * a Back / Forward step through the history (which puts the layer and scroll position back).
 * @param kind - "popstate" for Back / Forward, anything else for a new visit
 * @param url - the address now on screen
 * @param steps - for "popstate", how many steps the browser moved (negative = back)
 */
export function followNavigation(kind: string, url: string, steps: number | undefined): void {
	if (isNextNavigationReplace) {
		isNextNavigationReplace = false;
		historyStore.update((history) => replaceCurrentUrl(history, url));
		return;
	}
	if (kind === 'popstate' && steps !== undefined) {
		historyStore.update((history) => moveBy(history, steps));
		const arrived = get(historyStore).entries[get(historyStore).index];
		const isSamePage = arrived?.url === url;
		if (isSamePage && arrived.layerId !== null) {
			layerKeepers.at(-1)?.restore(arrived.layerId);
		}
		scrollToRestore = isSamePage ? arrived.scrollTop : null;
		restorePendingScroll();
		return;
	}
	const before = get(historyStore);
	historyStore.update((history) => recordVisit(history, url));
	if (get(historyStore) !== before) {
		scrollToRestore = newVisitStart?.() ?? 0;
		restorePendingScroll();
	}
}

/**
 * Saves the page's name once its title is set (titles come from each page's svelte:head).
 * @param windowTitle - the document title
 */
export function rememberPageTitle(windowTitle: string): void {
	historyStore.update((history) =>
		updateCurrentEntry(history, { title: readPageName(windowTitle) })
	);
}

/**
 * Goes one step back or forward, like the browser's buttons.
 * @param steps - -1 for Back, 1 for Forward
 */
export function travel(steps: number): void {
	if (findNeighbour(get(historyStore), steps) !== null) {
		window.history.go(steps);
	}
}

/**
 * Puts a waiting scroll position back once the page has drawn its content (two frames later,
 * so long lessons have their full height).
 */
function restorePendingScroll(): void {
	if (scrollToRestore === null) {
		return;
	}
	const target = scrollToRestore;
	requestAnimationFrame(() => {
		requestAnimationFrame(() => {
			const scrollArea = scrollAreas.at(-1);
			if (scrollArea !== undefined && scrollToRestore === target) {
				scrollArea.scrollTop = target;
				scrollToRestore = null;
			}
		});
	});
}

/** Forgets everything (for tests). */
export function resetNavigationHistory(): void {
	historyStore.set(emptyHistory);
	scrollAreas.length = 0;
	layerKeepers.length = 0;
	scrollToRestore = null;
	newVisitStart = null;
	isNextNavigationReplace = false;
}
