/**
 * navigation-history.test.ts
 * Unit tests for the app-wide Back / Forward history: visits, steps, titles and scroll positions.
 */

import { describe, expect, it } from 'vitest';
import {
	emptyHistory,
	findNeighbour,
	moveBy,
	readPageName,
	recordVisit,
	replaceCurrentUrl,
	updateCurrentEntry
} from './navigation-history';

describe('navigation history', () => {
	it('remembers every visit, not only the last one', () => {
		let history = recordVisit(emptyHistory, '/');
		history = recordVisit(history, '/lessons/three-areas');
		history = recordVisit(history, '/commands/git-add');

		expect(history.entries.map((entry) => entry.url)).toEqual([
			'/',
			'/lessons/three-areas',
			'/commands/git-add'
		]);
		expect(findNeighbour(history, -1)?.url).toBe('/lessons/three-areas');
		expect(findNeighbour(moveBy(history, -1), -1)?.url).toBe('/');
	});

	it('drops the pages ahead when visiting a new page after going back', () => {
		let history = recordVisit(recordVisit(recordVisit(emptyHistory, '/'), '/a'), '/b');
		history = moveBy(history, -1);
		history = recordVisit(history, '/c');

		expect(history.entries.map((entry) => entry.url)).toEqual(['/', '/a', '/c']);
		expect(findNeighbour(history, 1)).toBeNull();
	});

	it('stays inside the list and ignores a repeat of the page on screen', () => {
		const history = recordVisit(recordVisit(emptyHistory, '/'), '/');

		expect(history.entries).toHaveLength(1);
		expect(moveBy(history, -5).index).toBe(0);
		expect(findNeighbour(history, -1)).toBeNull();
	});

	it('keeps each page title, scroll position and layer', () => {
		let history = recordVisit(emptyHistory, '/lessons/three-areas');
		history = updateCurrentEntry(history, {
			title: 'Three areas',
			scrollTop: 420,
			layerId: 'underTheHood'
		});

		expect(history.entries[0]).toEqual({
			url: '/lessons/three-areas',
			title: 'Three areas',
			scrollTop: 420,
			layerId: 'underTheHood'
		});
	});

	it('replaces the address of the page on screen instead of adding a page', () => {
		let history = recordVisit(recordVisit(emptyHistory, '/'), '/search?q=a');
		history = replaceCurrentUrl(history, '/search?q=ab');
		history = replaceCurrentUrl(history, '/search?q=abc');

		expect(history.entries.map((entry) => entry.url)).toEqual(['/', '/search?q=abc']);
		expect(findNeighbour(history, -1)?.url).toBe('/');
		expect(replaceCurrentUrl(emptyHistory, '/search').entries).toHaveLength(1);
	});

	it('reads the page name from the window title', () => {
		expect(readPageName('Course map · GitRemastered')).toBe('Course map');
		expect(readPageName('GitRemastered')).toBe('Home');
	});
});
