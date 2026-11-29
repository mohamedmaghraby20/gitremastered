/**
 * progress.test.ts
 * Tests for saving and loading progress, with a fake storage standing in for the Tauri store.
 */

import { get } from 'svelte/store';
import { describe, expect, it, vi } from 'vitest';
import {
	createMemoryStorage,
	loadProgress,
	markChallengeFinished,
	markLessonFinished,
	saveActiveChallenge,
	progress,
	resetProgress,
	saveChosenPath,
	saveLessonTextSize,
	saveMotionReduced,
	savePanelSizes,
	saveLayerRead,
	saveLessonOpened,
	saveQuizResult,
	saveTerminalFontSize,
	saveThemeChoice
} from './progress';

describe('progress', () => {
	it('starts empty with the system theme when nothing was saved', async () => {
		const loaded = await loadProgress(createMemoryStorage());
		expect(loaded).toEqual({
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
		});
	});

	it('turns an old folded files desk into a folded Files panel', async () => {
		const storage = createMemoryStorage();
		await storage.set('progress', { isFilesDeskFolded: true, terminalShare: 60 });

		const loaded = await loadProgress(storage);

		expect(loaded.foldedLessonPanels).toEqual(['files']);
		expect(loaded).not.toHaveProperty('isFilesDeskFolded');
		expect(loaded).not.toHaveProperty('terminalShare');
	});

	it('puts broken lesson-screen choices back to their defaults', async () => {
		const storage = createMemoryStorage();
		await storage.set('progress', {
			foldedLessonPanels: 'files',
			isReadingMode: 'yes',
			isLessonSidebarOpen: 1
		});

		const loaded = await loadProgress(storage);

		expect(loaded.foldedLessonPanels).toBeNull();
		expect(loaded.isReadingMode).toBeNull();
		expect(loaded.isLessonSidebarOpen).toBe(false);
	});

	it('keeps finished lessons saved under their old name, finishedMissions', async () => {
		const storage = createMemoryStorage();
		await storage.set('progress', { finishedMissions: ['three-areas'], theme: 'dark' });

		const loaded = await loadProgress(storage);

		expect(loaded.finishedLessons).toEqual(['three-areas']);
		expect(loaded.theme).toBe('dark');
		expect(loaded).not.toHaveProperty('finishedMissions');
	});

	it('saves finished challenges, quiz results and the theme and text size, and loads them again', async () => {
		const storage = createMemoryStorage();
		await loadProgress(storage);

		await markLessonFinished('three-areas');
		await markLessonFinished('three-areas');
		await saveQuizResult('three-areas', { correctCount: 2, questionCount: 3 });
		await saveThemeChoice('dark');
		await saveTerminalFontSize(16);

		// A new session: load from the same storage.
		const reloaded = await loadProgress(storage);
		expect(reloaded).toEqual({
			finishedLessons: ['three-areas'],
			finishedChallenges: {},
			activeChallengeIds: {},
			quizResults: { 'three-areas': { correctCount: 2, questionCount: 3 } },
			theme: 'dark',
			terminalFontSize: 16,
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
		});
	});

	it('remembers the last opened lesson and the furthest layer read, across sessions', async () => {
		const storage = createMemoryStorage();
		await loadProgress(storage);

		await saveLessonOpened('three-areas');
		await saveLayerRead('three-areas', 'underTheHood');
		await saveLayerRead('three-areas', 'mustKnow');
		await saveLessonOpened('ignoring-files');

		const reloaded = await loadProgress(storage);
		expect(reloaded.lastOpenedLessonId).toBe('ignoring-files');
		expect(reloaded.furthestLayers).toEqual({ 'three-areas': 'underTheHood' });
	});

	it('writes to disk (save) after every change', async () => {
		const storage = createMemoryStorage();
		const saveSpy = vi.spyOn(storage, 'save');
		await loadProgress(storage);

		await markLessonFinished('three-areas');

		expect(saveSpy).toHaveBeenCalledOnce();
	});

	it('resets challenges, quizzes and reading places but keeps the theme and text size', async () => {
		await loadProgress(createMemoryStorage());
		await saveLessonOpened('three-areas');
		await saveLayerRead('three-areas', 'advanced');
		await saveThemeChoice('dark');
		await saveTerminalFontSize(16);
		await markLessonFinished('three-areas');

		await resetProgress();

		expect(get(progress)).toEqual({
			finishedLessons: [],
			finishedChallenges: {},
			activeChallengeIds: {},
			quizResults: {},
			theme: 'dark',
			terminalFontSize: 16,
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
		});
	});

	it('remembers the chosen path, text size, reduce motion and panel sizes, and keeps them on reset', async () => {
		const storage = createMemoryStorage();
		await loadProgress(storage);

		await saveChosenPath('book-path');
		await saveLessonTextSize(20);
		await saveMotionReduced(true);
		await savePanelSizes({ lessonColumnShare: 40 });
		await resetProgress();

		const reloaded = await loadProgress(storage);
		expect(reloaded.chosenPathId).toBe('book-path');
		expect(reloaded.lessonTextSize).toBe(20);
		expect(reloaded.isMotionReduced).toBe(true);
		expect(reloaded.lessonColumnShare).toBe(40);
	});

	it('remembers finished challenges and the active one; a finished challenge marks the lesson done', async () => {
		const storage = createMemoryStorage();
		await loadProgress(storage);

		await saveActiveChallenge('three-areas', 'two-commits');
		await markChallengeFinished('three-areas', 'two-commits');
		await markChallengeFinished('three-areas', 'two-commits');

		const reloaded = await loadProgress(storage);
		expect(reloaded.finishedChallenges).toEqual({ 'three-areas': ['two-commits'] });
		expect(reloaded.activeChallengeIds).toEqual({ 'three-areas': 'two-commits' });
		expect(reloaded.finishedLessons).toEqual(['three-areas']);
	});
});
