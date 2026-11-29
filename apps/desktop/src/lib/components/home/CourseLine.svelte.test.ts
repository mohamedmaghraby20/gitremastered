/**
 * CourseLine.svelte.test.ts
 * Component tests for the course line: one station per lesson with its state in words, one tab
 * stop with arrow-key movement, and a tooltip on hover and on keyboard focus.
 */

import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { CourseLineModule } from '$lib/home/course-line-layout';
import CourseLine from './CourseLine.svelte';

const modules: CourseLineModule[] = [
	{
		id: 'first',
		title: 'Orientation',
		lessons: [
			{ id: 'what-is-git', title: 'What is Git' },
			{ id: 'setup', title: 'Set up Git' }
		]
	},
	{
		id: 'second',
		title: 'Your daily loop',
		lessons: [{ id: 'start-a-repo', title: 'Start a repo' }]
	}
];

describe('CourseLine', () => {
	it('draws one station per lesson and says its state in words', async () => {
		await render(CourseLine, {
			modules,
			finishedLessonIds: ['what-is-git'],
			currentLessonId: 'setup'
		});

		await expect
			.element(page.getByRole('link', { name: '01, What is Git, Orientation, done' }))
			.toBeVisible();
		await expect
			.element(page.getByRole('link', { name: '02, Set up Git, Orientation, current lesson' }))
			.toHaveAttribute('aria-current', 'step');
		await expect
			.element(page.getByRole('link', { name: '03, Start a repo, Your daily loop, not started' }))
			.toHaveAttribute('href', '/lessons/start-a-repo');
	});

	it('is one tab stop, on the current lesson, and the arrow keys move between stations', async () => {
		await render(CourseLine, {
			modules,
			finishedLessonIds: [],
			currentLessonId: 'setup'
		});
		const currentStation = page.getByRole('link', { name: /^02,/ });
		const nextStation = page.getByRole('link', { name: /^03,/ });
		await expect.element(currentStation).toHaveAttribute('tabindex', '0');
		await expect
			.element(page.getByRole('link', { name: /^01,/ }))
			.toHaveAttribute('tabindex', '-1');

		(currentStation.element() as unknown as SVGAElement).focus();
		await userEvent.keyboard('{ArrowRight}');

		await expect.element(nextStation).toHaveFocus();
	});

	it('shows the lesson number and title when a station has keyboard focus', async () => {
		await render(CourseLine, {
			modules,
			finishedLessonIds: [],
			currentLessonId: null
		});

		(page.getByRole('link', { name: /^03,/ }).element() as unknown as SVGAElement).focus();

		await expect.element(page.getByText('03 · not started')).toBeVisible();
		await expect.element(page.getByText('Start a repo').first()).toBeVisible();
	});

	it('writes HEAD above the current lesson only', async () => {
		await render(CourseLine, {
			modules,
			finishedLessonIds: [],
			currentLessonId: 'setup'
		});

		await expect.element(page.getByText('HEAD')).toBeInTheDocument();
	});
});
