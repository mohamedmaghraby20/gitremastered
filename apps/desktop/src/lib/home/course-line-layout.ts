/**
 * course-line-layout.ts
 * The geometry of the Home screen's course line: where every lesson's station sits, where the
 * track runs, and where module names and HEAD go. Rows break only between modules and zigzag
 * (left to right, a rounded turn, right to left), so the whole course fits one box with no
 * scrollbar. All numbers are real CSS pixels: the component measures its box and passes the
 * width, so the drawing is never scaled (text stays at its token size, hit areas stay 24px);
 * a narrow box simply gets more rows. The component only draws what this returns.
 */

/** One lesson on the line. */
export type CourseLineLesson = { id: string; title: string };

/** A module of the path, with its lessons in order. */
export type CourseLineModule = { id: string; title: string; lessons: CourseLineLesson[] };

/** How far along the student is at one station. */
export type StationState = 'done' | 'current' | 'todo';

/** One station: a lesson's dot. */
export type CourseLineStation = {
	id: string;
	number: string; // "05", the lesson's place on this line
	title: string;
	moduleTitle: string; // the module the lesson belongs to (its full name)
	x: number;
	y: number;
	state: StationState;
};

/** A module's name, drawn under its first station. */
export type CourseLineModuleLabel = {
	moduleId: string;
	fullName: string; // the whole name (the stations' tooltips and labels carry it)
	shownName: string; // trimmed with "…" to the module's stretch of line
	x: number;
	y: number;
	anchor: 'start' | 'end'; // "end" on rows that run right to left
};

/** A small chevron on a turn, saying which way the next row runs. */
export type CourseLineChevron = { points: string; isDone: boolean };

/** Everything the component draws. */
export type CourseLineLayout = {
	width: number;
	height: number;
	stations: CourseLineStation[];
	moduleLabels: CourseLineModuleLabel[];
	chevrons: CourseLineChevron[];
	trackPath: string; // the whole line
	doneTrackPath: string | null; // the inked part, up to the current lesson; null before any
	head: { x: number; y: number } | null; // the current lesson's station
};

/** The width used when the box has not been measured yet. */
export const courseLineWidth = 880;

/** Space left and right of the rows. */
const sideMargin = 40;

/** Distance between two stations of one module. */
const stationSpacing = 27;

/** Extra distance between the last station of a module and the first of the next. */
const moduleGap = 14;

/** Distance between two rows. */
const rowSpacing = 50;

/** How far past the end of a row the line goes before it turns. */
const turnOverhang = 20;

/** Radius of a turn's rounded corners: the design's radius-medium (5px). */
const cornerRadius = 5;

/** Height above the first row, room for HEAD. */
const firstRowY = 40;

/** Height below the last row, room for its module names. */
const bottomPadding = 26;

/** How far below its row a module name's baseline sits. */
const moduleNameDrop = 17;

/** Width of one character of the module-name font (label-mono-small, 10px mono). */
const nameCharacterWidth = 6;

/** Gap kept at the end of a name's stretch, so names never touch the next module's. */
const nameRoomMargin = 8;

/** Where one row starts and ends, and which way it runs. */
type Row = { y: number; startX: number; endX: number; isForward: boolean };

/** What placing one row produces. */
type PlacedRow = {
	row: Row;
	stations: CourseLineStation[];
	moduleLabels: CourseLineModuleLabel[];
};

/**
 * Lays out the whole course line.
 * @param modules - the path's modules, in order
 * @param finishedLessonIds - the lessons the student finished
 * @param currentLessonId - the lesson HEAD sits on, or null before any lesson was opened
 * @param width - the box's measured width in CSS pixels
 * @returns stations, module names, track paths and the HEAD spot
 */
export function computeCourseLineLayout(
	modules: readonly CourseLineModule[],
	finishedLessonIds: readonly string[],
	currentLessonId: string | null,
	width = courseLineWidth
): CourseLineLayout {
	const lineWidth = Math.max(width, findSmallestWidth(modules));
	const stations: CourseLineStation[] = [];
	const moduleLabels: CourseLineModuleLabel[] = [];
	const rows: Row[] = [];
	for (const [rowIndex, rowModules] of splitModulesIntoRows(modules, lineWidth).entries()) {
		const placedRow = placeRow(rowModules, rowIndex, stations.length, lineWidth);
		rows.push(placedRow.row);
		stations.push(...placedRow.stations);
		moduleLabels.push(...placedRow.moduleLabels);
	}
	for (const station of stations) {
		station.state = findStationState(station.id, finishedLessonIds, currentLessonId);
	}
	return {
		width: lineWidth,
		height: firstRowY + Math.max(rows.length - 1, 0) * rowSpacing + bottomPadding,
		stations,
		moduleLabels,
		...describeTrack(rows, stations)
	};
}

/**
 * Finds the narrowest width that still fits the longest module on one row.
 * @param modules - the path's modules
 * @returns the width in CSS pixels
 */
function findSmallestWidth(modules: readonly CourseLineModule[]): number {
	const longestModule = Math.max(0, ...modules.map((pathModule) => measureModule(pathModule)));
	return longestModule + 2 * sideMargin;
}

/**
 * Shortens a module name so it fits its stretch of line.
 * @param name - the whole name
 * @param room - how many pixels the name may take
 * @returns the name, or its start followed by "…" when it is too long
 */
export function truncateModuleName(name: string, room: number): string {
	const maxCharacters = Math.floor(room / nameCharacterWidth);
	if (name.length <= maxCharacters) {
		return name;
	}
	if (maxCharacters < 2) {
		return '…';
	}
	return `${name.slice(0, maxCharacters - 1)}…`;
}

/**
 * Works out the track, its inked part, the chevrons and the HEAD spot.
 * @param rows - every row of the line
 * @param stations - every station, with its state set
 * @returns the track-related parts of the layout
 */
function describeTrack(
	rows: Row[],
	stations: CourseLineStation[]
): Pick<CourseLineLayout, 'trackPath' | 'doneTrackPath' | 'chevrons' | 'head'> {
	const currentStation = stations.find((station) => station.state === 'current');
	const currentRowIndex =
		currentStation === undefined ? -1 : rows.findIndex((row) => row.y === currentStation.y);
	const trackPath =
		rows.length === 0 ? '' : buildTrackPath(rows, rows.length - 1, rows[rows.length - 1].endX);
	const doneTrackPath =
		currentStation === undefined ? null : buildTrackPath(rows, currentRowIndex, currentStation.x);
	return {
		trackPath,
		doneTrackPath,
		chevrons: buildChevrons(rows, currentRowIndex),
		head: currentStation === undefined ? null : { x: currentStation.x, y: currentStation.y }
	};
}

/**
 * Tells how far along the student is at one lesson.
 * @param lessonId - the station's lesson
 * @param finishedLessonIds - the lessons finished
 * @param currentLessonId - the lesson HEAD sits on
 * @returns "current" (wins over "done"), "done" or "todo"
 */
function findStationState(
	lessonId: string,
	finishedLessonIds: readonly string[],
	currentLessonId: string | null
): StationState {
	if (lessonId === currentLessonId) {
		return 'current';
	}
	return finishedLessonIds.includes(lessonId) ? 'done' : 'todo';
}

/**
 * Measures how long a module's stretch of line is, from its first station to its last.
 * @param pathModule - the module
 * @returns the length in pixels
 */
function measureModule(pathModule: CourseLineModule): number {
	return Math.max(pathModule.lessons.length - 1, 0) * stationSpacing;
}

/**
 * Splits the modules into rows that fit the width. A module is never cut in two.
 * @param modules - the path's modules
 * @param lineWidth - the box's width
 * @returns the modules of each row
 */
function splitModulesIntoRows(
	modules: readonly CourseLineModule[],
	lineWidth: number
): CourseLineModule[][] {
	const rowCapacity = lineWidth - 2 * sideMargin;
	const rows: CourseLineModule[][] = [];
	let currentRow: CourseLineModule[] = [];
	let currentLength = 0;
	for (const pathModule of modules) {
		const lengthWithModule = currentLength + moduleGap + stationSpacing + measureModule(pathModule);
		if (currentRow.length > 0 && lengthWithModule > rowCapacity) {
			rows.push(currentRow);
			currentRow = [];
			currentLength = 0;
		}
		const gapBefore = currentRow.length === 0 ? 0 : moduleGap + stationSpacing;
		currentLength += gapBefore + measureModule(pathModule);
		currentRow.push(pathModule);
	}
	if (currentRow.length > 0) {
		rows.push(currentRow);
	}
	return rows;
}

/**
 * Places the stations and module names of one row.
 * @param rowModules - the modules on this row
 * @param rowIndex - 0 for the first row; even rows run left to right
 * @param stationsBefore - how many stations the earlier rows hold (for numbering)
 * @param lineWidth - the box's width
 * @returns the row's ends, stations and module names
 */
function placeRow(
	rowModules: CourseLineModule[],
	rowIndex: number,
	stationsBefore: number,
	lineWidth: number
): PlacedRow {
	const y = firstRowY + rowIndex * rowSpacing;
	const isForward = rowIndex % 2 === 0;
	const stations: CourseLineStation[] = [];
	const moduleLabels: CourseLineModuleLabel[] = [];
	let offset = 0;
	for (const [moduleIndex, pathModule] of rowModules.entries()) {
		if (moduleIndex > 0) {
			offset += moduleGap + stationSpacing;
		}
		const room = measureModule(pathModule) + moduleGap + stationSpacing - nameRoomMargin;
		for (const [lessonIndex, lesson] of pathModule.lessons.entries()) {
			const x = isForward ? sideMargin + offset : lineWidth - sideMargin - offset;
			const stationNumber = stationsBefore + stations.length + 1;
			stations.push({
				id: lesson.id,
				number: String(stationNumber).padStart(2, '0'),
				title: lesson.title,
				moduleTitle: pathModule.title,
				x,
				y,
				state: 'todo'
			});
			if (lessonIndex === 0) {
				moduleLabels.push(buildModuleLabel(pathModule, x, y, isForward, room));
			}
			if (lessonIndex < pathModule.lessons.length - 1) {
				offset += stationSpacing;
			}
		}
	}
	const startX = isForward ? sideMargin : lineWidth - sideMargin;
	const endX = isForward ? sideMargin + offset : lineWidth - sideMargin - offset;
	return { row: { y, startX, endX, isForward }, stations, moduleLabels };
}

/**
 * Builds the name drawn under a module's first station.
 * @param pathModule - the module
 * @param x - the first station's x
 * @param y - the row's y
 * @param isForward - whether the row runs left to right
 * @param room - the width the name may take
 * @returns the label
 */
function buildModuleLabel(
	pathModule: CourseLineModule,
	x: number,
	y: number,
	isForward: boolean,
	room: number
): CourseLineModuleLabel {
	const nudge = 3;
	return {
		moduleId: pathModule.id,
		fullName: pathModule.title,
		shownName: truncateModuleName(pathModule.title, room),
		x: isForward ? x - nudge : x + nudge,
		y: y + moduleNameDrop,
		anchor: isForward ? 'start' : 'end'
	};
}

/**
 * Finds the x of the vertical part of the turn between a row and the next one.
 * @param row - the row that ends
 * @param nextRow - the row that follows
 * @returns the turn's x, a little past whichever row end is further out
 */
function findTurnX(row: Row, nextRow: Row): number {
	if (row.isForward) {
		return Math.max(row.endX, nextRow.startX) + turnOverhang;
	}
	return Math.min(row.endX, nextRow.startX) - turnOverhang;
}

/**
 * Builds an SVG path along the rows, with rounded turns, and stops partway along one row.
 * @param rows - every row of the line
 * @param stopRowIndex - the row where the path ends
 * @param stopX - the x where the path ends on that row
 * @returns the path's "d" text
 */
function buildTrackPath(rows: Row[], stopRowIndex: number, stopX: number): string {
	let path = `M${rows[0].startX} ${rows[0].y}`;
	for (let rowIndex = 0; rowIndex < stopRowIndex; rowIndex += 1) {
		const row = rows[rowIndex];
		const nextRow = rows[rowIndex + 1];
		const turnX = findTurnX(row, nextRow);
		const side = row.isForward ? 1 : -1;
		const sweep = row.isForward ? 1 : 0;
		const cornerEndX = turnX - side * cornerRadius;
		path += ` H${cornerEndX}`;
		path += ` A${cornerRadius} ${cornerRadius} 0 0 ${sweep} ${turnX} ${row.y + cornerRadius}`;
		path += ` V${nextRow.y - cornerRadius}`;
		path += ` A${cornerRadius} ${cornerRadius} 0 0 ${sweep} ${cornerEndX} ${nextRow.y}`;
		path += ` H${nextRow.startX}`;
	}
	return `${path} H${stopX}`;
}

/**
 * Builds the small chevron at each turn, pointing the way the next row runs.
 * @param rows - every row of the line
 * @param currentRowIndex - the row HEAD is on, or -1; turns into rows up to it are inked
 * @returns one chevron per turn
 */
function buildChevrons(rows: Row[], currentRowIndex: number): CourseLineChevron[] {
	const halfLength = 2;
	const halfHeight = 3;
	const chevrons: CourseLineChevron[] = [];
	for (let rowIndex = 0; rowIndex < rows.length - 1; rowIndex += 1) {
		const row = rows[rowIndex];
		const nextRow = rows[rowIndex + 1];
		const side = row.isForward ? 1 : -1;
		const direction = -side;
		const centerX = findTurnX(row, nextRow) - side * (cornerRadius + halfHeight + 2);
		const baseX = centerX - direction * halfLength;
		const tipX = centerX + direction * halfLength;
		const y = nextRow.y;
		chevrons.push({
			points: `${baseX},${y - halfHeight} ${tipX},${y} ${baseX},${y + halfHeight}`,
			isDone: currentRowIndex >= rowIndex + 1
		});
	}
	return chevrons;
}
