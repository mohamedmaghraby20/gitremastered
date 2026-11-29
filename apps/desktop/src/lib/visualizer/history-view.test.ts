/**
 * history-view.test.ts
 * Tests for choosing the history map's view: a short history is shown whole, a long one
 * follows HEAD at a readable zoom.
 */

import { describe, expect, it } from 'vitest';
import type { PlacedStation } from './history-layout';
import { chooseHistoryView, followZoom, smallestFollowZoom } from './history-view';

/**
 * Places a row of commit stations, oldest on the left, with HEAD on the newest and the
 * next-commit station after it (like the real layout: 112 px stations, 40 px apart).
 * @param commitCount - how many commits
 * @returns the stations
 */
function rowOfStations(commitCount: number): PlacedStation[] {
	const stations: PlacedStation[] = [];
	for (let index = 0; index <= commitCount; index += 1) {
		const isNextCommit = index === commitCount;
		stations.push({
			id: isNextCommit ? 'next-commit' : `commit-${index}`,
			x: index * 96,
			y: 0,
			data: {
				shortId: isNextCommit ? '' : `c${index}`,
				message: '',
				branchNames: [],
				remoteBranchNames: [],
				tagNames: [],
				isHeadDetached: false,
				headBranchName: null,
				isUnreachable: false,
				isHead: index === commitCount - 1,
				isNextCommit
			}
		});
	}
	return stations;
}

const mapArea = { width: 700, height: 300 };

describe('chooseHistoryView', () => {
	it('shows a short history whole', () => {
		expect(chooseHistoryView(rowOfStations(2), mapArea)).toEqual({ kind: 'fit-all' });
	});

	it('follows HEAD and the next commit at a readable zoom when the history is long', () => {
		const view = chooseHistoryView(rowOfStations(25), mapArea);
		expect(view.kind).toBe('center');
		if (view.kind === 'center') {
			expect(view.zoom).toBe(followZoom);
			// Halfway between HEAD (commit 24, x 2304) and the end of the next-commit station.
			expect(view.x).toBe((24 * 96 + 25 * 96 + 76) / 2);
		}
	});

	it('zooms out a little to keep a second branch row in sight while following HEAD', () => {
		const stations = rowOfStations(25);
		// A commit on a second row, below the first one.
		stations.push({ ...stations[3], id: 'feature-commit', y: 72 });
		const view = chooseHistoryView(stations, mapArea);
		expect(view.kind).toBe('center');
		if (view.kind === 'center') {
			// Two rows are 132 px tall (72 + one 60 px station) and fit easily at the follow zoom.
			expect(view.zoom).toBe(followZoom);
			expect(view.zoom).toBeGreaterThan(smallestFollowZoom);
			// The view is centered between the two rows, not on HEAD's row alone.
			expect(view.y).toBe(132 / 2);
		}
	});

	it('fits when there is nothing to measure yet', () => {
		expect(chooseHistoryView([], mapArea)).toEqual({ kind: 'fit-all' });
		expect(chooseHistoryView(rowOfStations(25), { width: 0, height: 0 })).toEqual({
			kind: 'fit-all'
		});
	});
});
