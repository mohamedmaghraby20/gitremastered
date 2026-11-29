/**
 * track-style.ts
 * Decides how each piece of history track looks (docs/DESIGN.md "History lines"): the line
 * of work HEAD is on is solid; any other branch, and the bend between two rows, is dotted;
 * the link to the next commit and links to commits no branch reaches are faded dashes.
 * Pure logic, no screen code.
 */

import type { PlacedStation, Track } from './history-layout';

/** The CSS class that gives a track its look. */
export type TrackStyle = 'commit-track' | 'branch-track' | 'next-track' | 'lost-track';

/**
 * Finds the row HEAD's line of work sits on.
 * @param stations - every placed station
 * @returns the y position of HEAD's commit, or of the next-commit station before any commit
 */
export function findHeadRow(stations: PlacedStation[]): number {
	const headStation =
		stations.find((station) => station.data.isHead) ??
		stations.find((station) => station.data.isNextCommit);
	return headStation?.y ?? 0;
}

/**
 * Chooses the look of one track.
 * @param track - the track
 * @param rowOfStation - each station's y position, by station ID
 * @param headRow - the y position of HEAD's line of work
 * @returns the track's CSS class
 */
export function chooseTrackStyle(
	track: Track,
	rowOfStation: Map<string, number>,
	headRow: number
): TrackStyle {
	if (track.kind === 'next-commit') {
		return 'next-track';
	}
	if (track.kind === 'unreachable') {
		return 'lost-track';
	}
	const isOnHeadRow =
		rowOfStation.get(track.fromId) === headRow && rowOfStation.get(track.toId) === headRow;
	return isOnHeadRow ? 'commit-track' : 'branch-track';
}
