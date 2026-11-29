/**
 * metro-track.ts
 * Draws one piece of history track as an SVG path, like a metro line changing level
 * (docs/DESIGN.md "History lines"): inside one row the track is straight; a branch leaves its
 * commit, bends down at an angle and then runs parallel to the row above; a merge runs
 * parallel first and bends up into the merge commit. Corners are softly rounded.
 * Pure geometry, no screen code.
 */

/** A point on the map, in pixels. */
type Point = { x: number; y: number };

/** How far the track runs straight out of a station before it bends. */
const straightRun = 4;

/** The radius of the rounded corners where the track bends. */
const cornerRadius = 8;

/**
 * Builds the SVG path for a track from a parent commit to its child commit.
 * @param sourceX - where the track leaves the parent (right edge of its ring)
 * @param sourceY - the parent's row
 * @param targetX - where the track enters the child (left edge of its ring)
 * @param targetY - the child's row
 * @returns the SVG path data
 */
export function buildMetroPath(
	sourceX: number,
	sourceY: number,
	targetX: number,
	targetY: number
): string {
	const rowChange = Math.abs(targetY - sourceY);
	if (rowChange < 1) {
		return `M${sourceX} ${sourceY} H${targetX}`;
	}
	const room = targetX - sourceX - 2 * straightRun;
	if (room <= 0) {
		return `M${sourceX} ${sourceY} L${targetX} ${targetY}`;
	}
	// The slanted part is 45° when there is room, steeper when the stations sit close.
	const slantWidth = Math.min(rowChange, room);
	const isGoingDown = targetY > sourceY;
	const points: Point[] = isGoingDown
		? [
				{ x: sourceX, y: sourceY },
				{ x: sourceX + straightRun, y: sourceY },
				{ x: sourceX + straightRun + slantWidth, y: targetY },
				{ x: targetX, y: targetY }
			]
		: [
				{ x: sourceX, y: sourceY },
				{ x: targetX - straightRun - slantWidth, y: sourceY },
				{ x: targetX - straightRun, y: targetY },
				{ x: targetX, y: targetY }
			];
	return roundCorners(points, cornerRadius);
}

/**
 * Joins points with straight lines and rounds every inner corner with a short curve.
 * @param points - the corners of the line, in order (at least two)
 * @param radius - how far before and after each corner the curve starts and ends
 * @returns the SVG path data
 */
function roundCorners(points: Point[], radius: number): string {
	let path = `M${points[0].x} ${points[0].y}`;
	for (let index = 1; index < points.length - 1; index++) {
		const before = points[index - 1];
		const corner = points[index];
		const after = points[index + 1];
		// A corner never eats more than half of the line on either side of it.
		const curveLength = Math.min(radius, distance(before, corner) / 2, distance(corner, after) / 2);
		const curveStart = moveToward(corner, before, curveLength);
		const curveEnd = moveToward(corner, after, curveLength);
		path += ` L${round(curveStart.x)} ${round(curveStart.y)}`;
		path += ` Q${corner.x} ${corner.y} ${round(curveEnd.x)} ${round(curveEnd.y)}`;
	}
	const last = points[points.length - 1];
	return `${path} L${last.x} ${last.y}`;
}

/**
 * Measures the straight distance between two points.
 * @param from - the first point
 * @param to - the second point
 * @returns the distance in pixels
 */
function distance(from: Point, to: Point): number {
	return Math.hypot(to.x - from.x, to.y - from.y);
}

/**
 * Moves from one point toward another by a given length.
 * @param from - the start point
 * @param toward - the point to move toward
 * @param length - how far to move
 * @returns the new point
 */
function moveToward(from: Point, toward: Point, length: number): Point {
	const fullLength = distance(from, toward);
	if (fullLength === 0) {
		return from;
	}
	return {
		x: from.x + ((toward.x - from.x) / fullLength) * length,
		y: from.y + ((toward.y - from.y) / fullLength) * length
	};
}

/**
 * Rounds a coordinate to two decimals, to keep the path short and stable in tests.
 * @param value - the coordinate
 * @returns the rounded coordinate
 */
function round(value: number): number {
	return Math.round(value * 100) / 100;
}
