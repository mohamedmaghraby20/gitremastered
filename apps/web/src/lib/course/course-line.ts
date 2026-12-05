/**
 * course-line.ts
 * Lays the whole course out like the app's home screen: one station per lesson, rows that break
 * only between modules, and rows joined by rounded turns that zigzag down the page.
 */

/** One module, as the course line needs it. */
export type LineModule = { lessonCount: number };

export type LineStation = { x: number; y: number; moduleIndex: number; isFirstOfModule: boolean };

export type CourseLineLayout = {
	path: string;
	stations: LineStation[];
	width: number;
	height: number;
};

// Layout numbers for the drawing, in its own units (the SVG scales to fit).
const maxStationsPerRow = 24;
const stationGap = 44;
const leftEdge = 40;
const rightEdge = 1140;
const turnRadius = 22;
const rowGap = 76;
const firstRowY = 50;

/**
 * Splits the modules into rows, never breaking a module across two rows.
 * @param modules - the modules in course order
 * @returns rows of stations, each knowing its module
 */
function splitIntoRows(
	modules: LineModule[]
): { moduleIndex: number; isFirstOfModule: boolean }[][] {
	const rows: { moduleIndex: number; isFirstOfModule: boolean }[][] = [[]];
	modules.forEach((module, moduleIndex) => {
		const currentRow = rows[rows.length - 1];
		if (currentRow.length > 0 && currentRow.length + module.lessonCount > maxStationsPerRow) {
			rows.push([]);
		}
		for (let lesson = 0; lesson < module.lessonCount; lesson++) {
			rows[rows.length - 1].push({ moduleIndex, isFirstOfModule: lesson === 0 });
		}
	});
	return rows;
}

/**
 * Builds the course line's stations and the track that joins them.
 * @param modules - the modules in course order, with their lesson counts
 * @returns the station positions, the SVG path of the track and the drawing size
 */
export function buildCourseLine(modules: LineModule[]): CourseLineLayout {
	const rows = splitIntoRows(modules);
	const stations: LineStation[] = [];
	let path = '';

	rows.forEach((row, rowIndex) => {
		const y = firstRowY + rowIndex * rowGap;
		const goingRight = rowIndex % 2 === 0;
		const stationX = (column: number) =>
			goingRight ? leftEdge + 30 + column * stationGap : rightEdge - 30 - column * stationGap;

		row.forEach((lesson, column) => stations.push({ x: stationX(column), y, ...lesson }));
		if (rowIndex === 0) {
			path = `M${stationX(0)} ${y}`;
		}
		if (rowIndex === rows.length - 1) {
			path += ` H${stationX(row.length - 1)}`;
			return;
		}
		const nextY = y + rowGap;
		const edge = goingRight ? rightEdge : leftEdge;
		const inward = goingRight ? -turnRadius : turnRadius;
		const sweep = goingRight ? 1 : 0;
		path +=
			` H${edge + inward} A${turnRadius} ${turnRadius} 0 0 ${sweep} ${edge} ${y + turnRadius}` +
			` V${nextY - turnRadius} A${turnRadius} ${turnRadius} 0 0 ${sweep} ${edge + inward} ${nextY}`;
	});

	return {
		path,
		stations,
		width: rightEdge + leftEdge,
		height: firstRowY * 2 + (rows.length - 1) * rowGap
	};
}
