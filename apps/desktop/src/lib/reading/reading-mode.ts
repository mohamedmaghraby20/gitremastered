/**
 * reading-mode.ts
 * The pure logic behind Reading mode's tools (docs/DESIGN.md "Reading mode"): the section
 * outline built from a layer's Markdown, how far the student has read and how many minutes
 * are left, and the remembered reading spot per lesson. No screens, no storage.
 */

import type { LessonLayerId } from '@gitremastered/course-engine/types/lesson';

/** One entry of the section outline: a "###" heading of the layer, as plain text. */
export type OutlineItem = { title: string };

/** Where the student was in a lesson: the layer and how far down its column was scrolled. */
export type ReadingSpot = { layerId: LessonLayerId; scrollTop: number };

/** The most lessons whose reading spot is kept; the oldest is dropped beyond that. */
export const keptSpotCount = 80;

/**
 * Builds the section outline of a layer from its Markdown: every "###" heading outside code
 * blocks, in order, with backticks and other inline marks removed. The lesson renders the same
 * headings as h3, so the n-th outline item matches the n-th h3 on screen.
 * @param markdown - the layer's Markdown
 * @returns the outline, top to bottom
 */
export function buildLessonOutline(markdown: string): OutlineItem[] {
	const outline: OutlineItem[] = [];
	let isInCodeBlock = false;
	for (const line of markdown.split('\n')) {
		if (line.trimStart().startsWith('```')) {
			isInCodeBlock = !isInCodeBlock;
			continue;
		}
		const heading = /^###\s+(.+?)\s*$/.exec(line);
		if (!isInCodeBlock && heading !== null) {
			outline.push({ title: heading[1].replace(/[`*_]/g, '') });
		}
	}
	return outline;
}

/**
 * Works out how far down a scroll area the student has read.
 * @param scrollTop - pixels scrolled
 * @param scrollHeight - the content's full height
 * @param clientHeight - the visible height
 * @returns a number from 0 (top) to 1 (the end is in view)
 */
export function findReadProgress(
	scrollTop: number,
	scrollHeight: number,
	clientHeight: number
): number {
	const scrollableHeight = scrollHeight - clientHeight;
	if (scrollableHeight <= 0) {
		return 1;
	}
	return Math.min(1, Math.max(0, scrollTop / scrollableHeight));
}

/**
 * Estimates the reading minutes left from the lesson's reading time and the progress.
 * @param totalMinutes - the lesson's reading time
 * @param progress - how far the student has read, from 0 to 1
 * @returns whole minutes left, never below 0
 */
export function findMinutesLeft(totalMinutes: number, progress: number): number {
	return Math.max(0, Math.ceil(totalMinutes * (1 - progress)));
}

/**
 * Remembers where the student is in a lesson, keeping the list small: the newest spot goes
 * last, and the oldest lessons are dropped beyond keptSpotCount.
 * @param spots - the spots saved so far, by lesson ID
 * @param lessonId - the lesson being read
 * @param spot - its layer and scroll position
 * @returns the new spots
 */
export function rememberReadingSpot(
	spots: Record<string, ReadingSpot>,
	lessonId: string,
	spot: ReadingSpot
): Record<string, ReadingSpot> {
	const otherLessons = Object.entries(spots).filter(([savedId]) => savedId !== lessonId);
	const keptLessons = otherLessons.slice(Math.max(0, otherLessons.length - (keptSpotCount - 1)));
	return { ...Object.fromEntries(keptLessons), [lessonId]: spot };
}
