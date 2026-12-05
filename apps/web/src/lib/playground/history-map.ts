/**
 * history-map.ts
 * Turns the toy repository's commits into positions for the hero's small history map:
 * main on the lower line, other branches above, curved lines between a commit and its parents,
 * and a label at the tip of each branch.
 */

import type { ToyRepository } from './toy-repository.ts';

export type MapNode = { id: string; x: number; y: number; lane: 0 | 1; isHead: boolean };
export type MapEdge = { key: string; path: string; isSideLine: boolean };
export type MapLabel = { name: string; x: number; y: number; width: number; isHead: boolean };
export type HistoryMap = { nodes: MapNode[]; edges: MapEdge[]; labels: MapLabel[]; width: number };

// Layout numbers for a 132px tall drawing.
const stationGap = 54;
const firstStationX = 24;
const mainLineY = 86;
const branchLineY = 38;
export const historyMapHeight = 132;

/**
 * Lays out the commits of a toy repository.
 * @param repository - the repository to draw
 * @returns nodes, edges, branch labels and the drawing's width
 */
export function buildHistoryMap(repository: ToyRepository): HistoryMap {
	const headCommitId = repository.branches[repository.head];
	const positions = new Map<string, { x: number; y: number }>();

	const nodes: MapNode[] = repository.commits.map((commit, index) => {
		const x = firstStationX + index * stationGap;
		const y = commit.lane === 0 ? mainLineY : branchLineY;
		positions.set(commit.id, { x, y });
		return { id: commit.id, x, y, lane: commit.lane, isHead: commit.id === headCommitId };
	});

	const edges: MapEdge[] = repository.commits.flatMap((commit) =>
		commit.parents.map((parentId, parentIndex) => {
			const from = positions.get(parentId) ?? { x: 0, y: mainLineY };
			const to = positions.get(commit.id) ?? from;
			const bendX = (from.x + to.x) / 2;
			const isSideLine = from.y !== to.y || to.y === branchLineY;
			return {
				key: `${commit.id}-${parentIndex}`,
				path: `M${from.x} ${from.y} C${bendX} ${from.y} ${bendX} ${to.y} ${to.x} ${to.y}`,
				isSideLine
			};
		})
	);

	const labels: MapLabel[] = Object.entries(repository.branches).map(([name, commitId]) => {
		const spot = positions.get(commitId) ?? { x: firstStationX, y: mainLineY };
		return {
			name,
			x: spot.x + 14,
			y: name === 'main' ? 96 : 4,
			width: name.length * 7 + 12,
			isHead: name === repository.head
		};
	});

	const width = Math.max(360, firstStationX + repository.commits.length * stationGap + 110);
	return { nodes, edges, labels, width };
}
