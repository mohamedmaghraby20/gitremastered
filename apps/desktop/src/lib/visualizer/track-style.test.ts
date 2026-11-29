/**
 * track-style.test.ts
 * Tests for choosing a track's look: solid on HEAD's row, dotted elsewhere, dashed for the
 * next commit and for lost commits.
 */

import { describe, expect, it } from 'vitest';
import type { PlacedStation, StationData, Track } from './history-layout';
import { chooseTrackStyle, findHeadRow } from './track-style';

/**
 * Builds a placed station.
 * @param id - the station ID
 * @param y - its row position
 * @param flags - isHead or isNextCommit
 * @returns the station
 */
function station(id: string, y: number, flags: Partial<StationData> = {}): PlacedStation {
	return {
		id,
		x: 0,
		y,
		data: {
			shortId: id,
			message: '',
			branchNames: [],
			remoteBranchNames: [],
			tagNames: [],
			isHead: false,
			headBranchName: null,
			isHeadDetached: false,
			isNextCommit: false,
			isUnreachable: false,
			...flags
		}
	};
}

/**
 * Builds a track.
 * @param fromId - the parent
 * @param toId - the child
 * @param kind - the track kind
 * @returns the track
 */
function track(fromId: string, toId: string, kind: Track['kind'] = 'commit'): Track {
	return { id: `${fromId}->${toId}`, fromId, toId, kind };
}

const rows = new Map([
	['a', 0],
	['b', 0],
	['c', 72],
	['d', 72]
]);

describe('findHeadRow', () => {
	it('is the row of HEAD’s commit', () => {
		expect(findHeadRow([station('a', 0), station('c', 72, { isHead: true })])).toBe(72);
	});

	it('is the next-commit row before the first commit', () => {
		expect(findHeadRow([station('next', 0, { isNextCommit: true })])).toBe(0);
	});
});

describe('chooseTrackStyle', () => {
	it('draws HEAD’s line of work solid', () => {
		expect(chooseTrackStyle(track('a', 'b'), rows, 0)).toBe('commit-track');
	});

	it('draws another branch and the bend between rows dotted', () => {
		expect(chooseTrackStyle(track('c', 'd'), rows, 0)).toBe('branch-track');
		expect(chooseTrackStyle(track('a', 'c'), rows, 0)).toBe('branch-track');
	});

	it('fades the link to the next commit and to lost commits', () => {
		expect(chooseTrackStyle(track('b', 'next', 'next-commit'), rows, 0)).toBe('next-track');
		expect(chooseTrackStyle(track('a', 'b', 'unreachable'), rows, 0)).toBe('lost-track');
	});
});
