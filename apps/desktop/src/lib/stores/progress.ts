/**
 * progress.ts
 * The one module that saves and loads the student's progress: finished lessons and challenges, quiz
 * results, the last opened lesson and the furthest layer read in each, plus screen choices
 * (theme, terminal and lesson text size, reduce motion, chosen path, the lesson column's width,
 * the lesson screen's side panel, folded panels and reading mode). In the desktop app it uses the
 * Tauri store
 * plugin (a small JSON file in the app's data folder); in a plain browser it keeps progress in
 * memory only.
 * Screens read the `progress` store and call the functions below; nothing else touches storage.
 */

import { writable, get, type Readable } from 'svelte/store';
import { isTauri } from '@tauri-apps/api/core';
import type { ThemeChoice } from '$lib/theme/theme';
import type { LessonLayerId } from '@gitremastered/course-engine/types/lesson';
import { isFurtherLayer } from '$lib/progress/learning-summary';
import { savedHistoryHeightRange, type ShareLimits } from '$lib/layout/panel-sizes';
import { rememberReadingSpot, type ReadingSpot } from '$lib/reading/reading-mode';

/** One saved quiz result. */
export type QuizResult = { correctCount: number; questionCount: number };

/** The two orders of the course: by what you need at work, or by Pro Git chapter. */
export type CoursePathId = 'pro-path' | 'book-path';

/** The three folding panels on the right of the lesson screen. */
export type LessonPanelId = 'files' | 'history' | 'terminal';

/** How wide the lesson text is in Reading mode. */
export type ReadingWidth = 'normal' | 'wide';

/** Everything the app remembers between sessions. */
export type ProgressData = {
	finishedLessons: string[]; // lesson IDs with at least one finished challenge ("lesson done")
	finishedChallenges: Record<string, string[]>; // by lesson ID, the challenge IDs finished
	activeChallengeIds: Record<string, string>; // by lesson ID, the challenge being worked on
	quizResults: Record<string, QuizResult>; // by lesson ID, the latest result
	theme: ThemeChoice;
	terminalFontSize: number | null; // pixels, chosen with Ctrl + / -; null = the design's size
	lastOpenedLessonId: string | null; // for "Pick up where you left off"; null before the first lesson
	furthestLayers: Record<string, LessonLayerId>; // by lesson ID, the deepest layer opened
	chosenPathId: CoursePathId; // the path picked on home and the course map
	lessonTextSize: number | null; // pixels, from Settings; null = the design's size
	isMotionReduced: boolean; // the app's own "Reduce motion" switch in Settings
	lessonColumnShare: number | null; // percent of the lesson screen's width; null = default
	historyHeight: number | null; // History panel's height in px, set by dragging; null = default
	isLessonSidebarOpen: boolean; // the student opened the full side panel on lesson pages
	foldedLessonPanels: LessonPanelId[] | null; // panels the student folded; null = the default
	isReadingMode: boolean | null; // reading mode on the lesson screen; null = the default
	readingWidth: ReadingWidth; // the text column's width in Reading mode
	readingSpots: Record<string, ReadingSpot>; // by lesson ID, where the student was reading
};

/** The few storage actions this module needs (the Tauri store has them; tests pass a fake). */
export type KeyValueStorage = {
	get: <Value>(key: string) => Promise<Value | undefined>;
	set: (key: string, value: unknown) => Promise<void>;
	save: () => Promise<void>;
};

/** The single key the progress is saved under. */
const progressKey = 'progress';

/** The file name of the store in the app's data folder. */
const storeFileName = 'progress.json';

/** Progress for a student who has not started yet. */
export const emptyProgress: ProgressData = {
	finishedLessons: [],
	finishedChallenges: {},
	activeChallengeIds: {},
	quizResults: {},
	theme: 'system',
	terminalFontSize: null,
	lastOpenedLessonId: null,
	furthestLayers: {},
	chosenPathId: 'pro-path',
	lessonTextSize: null,
	isMotionReduced: false,
	lessonColumnShare: null,
	historyHeight: null,
	isLessonSidebarOpen: false,
	foldedLessonPanels: null,
	isReadingMode: null,
	readingWidth: 'normal',
	readingSpots: {}
};

const progressStore = writable<ProgressData>(emptyProgress);

/** The current progress, for screens to read (for example the sidebar's done marks). */
export const progress: Readable<ProgressData> = progressStore;

let storage: KeyValueStorage = createMemoryStorage();

/** Progress as saved by any version of the app, including fields that were renamed or dropped. */
type SavedProgress = Partial<ProgressData> & {
	finishedMissions?: string[];
	isFilesDeskFolded?: boolean;
	terminalShare?: number | null;
};

/** The panel IDs a saved "folded panels" list may contain. */
const lessonPanelIds: readonly LessonPanelId[] = ['files', 'history', 'terminal'];

/**
 * Chooses where progress is kept and loads what was saved.
 * @param chosenStorage - the storage to use; the Tauri store in the app by default
 * @returns the loaded progress
 */
export async function loadProgress(chosenStorage?: KeyValueStorage): Promise<ProgressData> {
	storage = chosenStorage ?? (await openDefaultStorage());
	const saved = await storage.get<SavedProgress>(progressKey);
	const loaded: ProgressData = checkLessonViewFields({
		...emptyProgress,
		...renameOldFields(saved)
	});
	progressStore.set(loaded);
	return loaded;
}

/**
 * Moves fields saved under an old name to their current name, so no student loses progress.
 * Renamed so far: finishedMissions -> finishedLessons (2026-11-27); the folded files desk
 * (isFilesDeskFolded) becomes a folded Files panel (2026-11-29). terminalShare is dropped.
 * @param saved - the progress as read from storage, or undefined when nothing was saved
 * @returns the same progress with only current field names
 */
function renameOldFields(saved: SavedProgress | undefined): Partial<ProgressData> {
	if (saved === undefined) {
		return {};
	}
	const { finishedMissions, isFilesDeskFolded, terminalShare, ...currentFields } = saved;
	void terminalShare;
	const renamed: Partial<ProgressData> = { ...currentFields };
	if (finishedMissions !== undefined && currentFields.finishedLessons === undefined) {
		renamed.finishedLessons = finishedMissions;
	}
	if (isFilesDeskFolded === true && currentFields.foldedLessonPanels === undefined) {
		renamed.foldedLessonPanels = ['files'];
	}
	return renamed;
}

/**
 * Tells whether a saved value is a number inside its range.
 * @param value - the saved value, of any type
 * @param limits - the smallest and largest allowed value
 * @returns true for a usable number
 */
function isNumberWithin(value: unknown, limits: ShareLimits): value is number {
	return typeof value === 'number' && value >= limits.smallest && value <= limits.largest;
}

/**
 * Puts the lesson screen's saved choices back to their defaults when they are not what the app
 * expects (an old or hand-edited file), so a bad value can never break the lesson screen.
 * @param loaded - the progress after merging what was saved
 * @returns the same progress with safe lesson-screen fields
 */
function checkLessonViewFields(loaded: ProgressData): ProgressData {
	const panels: unknown = loaded.foldedLessonPanels;
	const isPanelList =
		Array.isArray(panels) &&
		panels.every((panelId) => lessonPanelIds.includes(panelId as LessonPanelId));
	return {
		...loaded,
		foldedLessonPanels: isPanelList ? (panels as LessonPanelId[]) : null,
		isReadingMode: typeof loaded.isReadingMode === 'boolean' ? loaded.isReadingMode : null,
		historyHeight: isNumberWithin(loaded.historyHeight, savedHistoryHeightRange)
			? loaded.historyHeight
			: null,
		isLessonSidebarOpen: loaded.isLessonSidebarOpen === true,
		readingWidth: loaded.readingWidth === 'wide' ? 'wide' : 'normal',
		readingSpots:
			typeof loaded.readingSpots === 'object' && loaded.readingSpots !== null
				? loaded.readingSpots
				: {}
	};
}

/**
 * Remembers that a lesson's challenge is done.
 * @param lessonId - the lesson
 */
export async function markLessonFinished(lessonId: string): Promise<void> {
	const current = get(progressStore);
	if (current.finishedLessons.includes(lessonId)) {
		return;
	}
	await saveProgress({ ...current, finishedLessons: [...current.finishedLessons, lessonId] });
}

/**
 * Remembers that a challenge is done; the lesson then counts as done too.
 * @param lessonId - the lesson
 * @param challengeId - the finished challenge
 */
export async function markChallengeFinished(lessonId: string, challengeId: string): Promise<void> {
	const current = get(progressStore);
	const finishedHere = current.finishedChallenges[lessonId] ?? [];
	if (finishedHere.includes(challengeId)) {
		return;
	}
	await saveProgress({
		...current,
		finishedChallenges: {
			...current.finishedChallenges,
			[lessonId]: [...finishedHere, challengeId]
		},
		finishedLessons: current.finishedLessons.includes(lessonId)
			? current.finishedLessons
			: [...current.finishedLessons, lessonId]
	});
}

/**
 * Remembers which challenge a lesson's practice project is set up for, so reopening the lesson
 * keeps the student's work in it.
 * @param lessonId - the lesson
 * @param challengeId - the challenge just started
 */
export async function saveActiveChallenge(lessonId: string, challengeId: string): Promise<void> {
	const current = get(progressStore);
	await saveProgress({
		...current,
		activeChallengeIds: { ...current.activeChallengeIds, [lessonId]: challengeId }
	});
}

/**
 * Remembers a lesson's latest quiz result.
 * @param lessonId - the lesson
 * @param result - how many answers were right, out of how many
 */
export async function saveQuizResult(lessonId: string, result: QuizResult): Promise<void> {
	const current = get(progressStore);
	await saveProgress({ ...current, quizResults: { ...current.quizResults, [lessonId]: result } });
}

/**
 * Remembers the chosen theme.
 * @param theme - "light", "dark" or "system"
 */
export async function saveThemeChoice(theme: ThemeChoice): Promise<void> {
	await saveProgress({ ...get(progressStore), theme });
}

/**
 * Remembers the terminal's text size.
 * @param fontSize - the size in pixels, or null to go back to the design's size
 */
export async function saveTerminalFontSize(fontSize: number | null): Promise<void> {
	await saveProgress({ ...get(progressStore), terminalFontSize: fontSize });
}

/**
 * Remembers the lesson text size from Settings.
 * @param textSize - the size in pixels, or null for the design's size
 */
export async function saveLessonTextSize(textSize: number | null): Promise<void> {
	await saveProgress({ ...get(progressStore), lessonTextSize: textSize });
}

/**
 * Remembers the app's own "Reduce motion" switch.
 * @param isReduced - true when the student turned motion off
 */
export async function saveMotionReduced(isReduced: boolean): Promise<void> {
	await saveProgress({ ...get(progressStore), isMotionReduced: isReduced });
}

/**
 * Remembers the panel sizes the student dragged on the lesson screen.
 * @param sizes - the lesson column's share in percent and the History panel's height in
 *                pixels (null = default)
 */
export async function savePanelSizes(
	sizes: Partial<Pick<ProgressData, 'lessonColumnShare' | 'historyHeight'>>
): Promise<void> {
	await saveProgress({ ...get(progressStore), ...sizes });
}

/**
 * Remembers how wide the lesson text is in Reading mode.
 * @param width - "normal" or "wide"
 */
export async function saveReadingWidth(width: ReadingWidth): Promise<void> {
	await saveProgress({ ...get(progressStore), readingWidth: width });
}

/**
 * Remembers where the student is reading in a lesson, so reopening it returns there.
 * @param lessonId - the lesson
 * @param spot - its layer and the column's scroll position
 */
export async function saveReadingSpot(lessonId: string, spot: ReadingSpot): Promise<void> {
	const current = get(progressStore);
	await saveProgress({
		...current,
		readingSpots: rememberReadingSpot(current.readingSpots, lessonId, spot)
	});
}

/**
 * Remembers whether the full side panel is open on lesson pages (folded to the rail otherwise).
 * @param isOpen - true when the student opened it
 */
export async function saveLessonSidebarOpen(isOpen: boolean): Promise<void> {
	await saveProgress({ ...get(progressStore), isLessonSidebarOpen: isOpen });
}

/**
 * Remembers which of the lesson screen's panels the student folded.
 * @param foldedPanels - the folded panels (an empty list means all open)
 */
export async function saveFoldedLessonPanels(foldedPanels: LessonPanelId[]): Promise<void> {
	await saveProgress({ ...get(progressStore), foldedLessonPanels: foldedPanels });
}

/**
 * Remembers whether reading mode is on.
 * @param isOn - true when only the lesson text is shown
 */
export async function saveReadingMode(isOn: boolean): Promise<void> {
	await saveProgress({ ...get(progressStore), isReadingMode: isOn });
}

/**
 * Remembers which path the student follows.
 * @param pathId - "pro-path" or "book-path"
 */
export async function saveChosenPath(pathId: CoursePathId): Promise<void> {
	await saveProgress({ ...get(progressStore), chosenPathId: pathId });
}

/**
 * Remembers the lesson the student opened last, for "Pick up where you left off".
 * @param lessonId - the lesson on screen
 */
export async function saveLessonOpened(lessonId: string): Promise<void> {
	const current = get(progressStore);
	if (current.lastOpenedLessonId === lessonId) {
		return;
	}
	await saveProgress({ ...current, lastOpenedLessonId: lessonId });
}

/**
 * Remembers that a reading layer was opened, if it is deeper than any opened before.
 * @param lessonId - the lesson
 * @param layerId - the layer just opened
 */
export async function saveLayerRead(lessonId: string, layerId: LessonLayerId): Promise<void> {
	const current = get(progressStore);
	if (!isFurtherLayer(layerId, current.furthestLayers[lessonId])) {
		return;
	}
	await saveProgress({
		...current,
		furthestLayers: { ...current.furthestLayers, [lessonId]: layerId }
	});
}

/** Forgets challenges, quiz results and reading places (screen choices like the theme stay). */
export async function resetProgress(): Promise<void> {
	const current = get(progressStore);
	await saveProgress({
		...emptyProgress,
		theme: current.theme,
		terminalFontSize: current.terminalFontSize,
		chosenPathId: current.chosenPathId,
		lessonTextSize: current.lessonTextSize,
		isMotionReduced: current.isMotionReduced,
		lessonColumnShare: current.lessonColumnShare,
		historyHeight: current.historyHeight,
		isLessonSidebarOpen: current.isLessonSidebarOpen,
		foldedLessonPanels: current.foldedLessonPanels,
		isReadingMode: current.isReadingMode,
		readingWidth: current.readingWidth
	});
}

/**
 * Updates the store and writes it to storage.
 * @param newProgress - the full new progress
 */
async function saveProgress(newProgress: ProgressData): Promise<void> {
	progressStore.set(newProgress);
	await storage.set(progressKey, newProgress);
	await storage.save();
}

/**
 * Opens the Tauri store in the desktop app, or memory storage in a plain browser.
 * @returns the storage
 */
async function openDefaultStorage(): Promise<KeyValueStorage> {
	if (!isTauri()) {
		return createMemoryStorage();
	}
	const { load } = await import('@tauri-apps/plugin-store');
	return load(storeFileName, { autoSave: false, defaults: {} });
}

/**
 * Builds a storage that only lives in memory (used outside the desktop app and before loading).
 * @returns the storage
 */
export function createMemoryStorage(): KeyValueStorage {
	const values = new Map<string, unknown>();
	return {
		get: <Value>(key: string) => Promise.resolve(values.get(key) as Value | undefined),
		set: (key, value) => {
			values.set(key, value);
			return Promise.resolve();
		},
		save: () => Promise.resolve()
	};
}
