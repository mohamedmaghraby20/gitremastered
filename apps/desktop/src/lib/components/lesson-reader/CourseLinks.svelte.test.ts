/**
 * CourseLinks.svelte.test.ts
 * Component tests for links between lessons, with the real content: the hover card after a 400ms
 * pause on hover (also from one link to the next), staying open while the pointer is on it, and
 * on keyboard focus (read by screen readers, hidden with Esc), and the lesson reader coming back
 * on the same layer with the top bar's Back.
 */

import { page, userEvent } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { getLesson } from '$lib/content/course-content';
import {
	followNavigation,
	rememberScrollPosition,
	resetNavigationHistory
} from '$lib/stores/navigation-history';
import LessonMarkdown from './LessonMarkdown.svelte';
import LessonReader from './LessonReader.svelte';

/**
 * Reads the hover card's text.
 * @returns the text, or "" when no card is shown
 */
function readCardText(): string {
	return document.querySelector('[role=tooltip]')?.textContent ?? '';
}

describe('course links', () => {
	it('show a card on hover with the lesson and what a click does', async () => {
		await render(LessonMarkdown, { markdown: 'Next: [ignore files](lesson:ignoring-files).' });
		const link = page.getByRole('link', { name: 'ignore files' });

		await link.hover();

		await expect.poll(readCardText).toContain('Ignore files with .gitignore');
		expect(readCardText()).toContain('Click to open this lesson.');
		const cardId = document.querySelector('[role=tooltip]')?.id ?? '';
		await expect.element(link).toHaveAttribute('aria-describedby', cardId);
	});

	it('wait for a pause before showing the card, so a passing pointer shows nothing', async () => {
		await render(LessonMarkdown, { markdown: 'On [branch](term:branch) main.' });

		// Checked right after the hover (no extra wait), so a slow test machine cannot pass 400ms.
		await page.getByRole('link', { name: 'branch' }).hover();

		expect(readCardText()).toBe('');
		await expect.poll(readCardText).toContain('Branches are just pointers');
	});

	it('wait the pause again when the pointer moves straight to the next link', async () => {
		await render(LessonMarkdown, {
			markdown: 'See [branch](term:branch) and [ignore files](lesson:ignoring-files).'
		});
		await page.getByRole('link', { name: 'branch' }).hover();
		await expect.poll(readCardText).toContain('Branches are just pointers');

		// Checked right after the move (no extra wait), so a slow test machine cannot pass 400ms.
		await page.getByRole('link', { name: 'ignore files' }).hover();

		expect(readCardText()).not.toContain('Ignore files with .gitignore');
		await expect.poll(readCardText).toContain('Ignore files with .gitignore');
	});

	it('show the card on keyboard focus and hide it with Esc', async () => {
		await render(LessonMarkdown, { markdown: 'On [branch](term:branch) main.' });

		(page.getByRole('link', { name: 'branch' }).element() as HTMLElement).focus();
		await expect
			.poll(readCardText)
			.toContain('Click to open the lesson: Branches are just pointers');

		await userEvent.keyboard('{Escape}');
		await expect.poll(readCardText).toBe('');
	});

	it('keep the card open while the pointer is on it', async () => {
		await render(LessonMarkdown, { markdown: 'On [branch](term:branch) main.' });
		await page.getByRole('link', { name: 'branch' }).hover();
		await expect.poll(readCardText).toContain('Branches are just pointers');

		await page.getByRole('tooltip').hover();
		await new Promise((resolve) => setTimeout(resolve, 300));

		expect(readCardText()).toContain('Branches are just pointers');
	});

	it('bring the student back to the same layer with Back', async () => {
		const pilot = getLesson('three-areas');
		if (pilot === undefined) {
			throw new Error('the pilot lesson is missing');
		}
		resetNavigationHistory();
		await render(LessonReader, { lesson: pilot, place: null });
		followNavigation('enter', '/lessons/three-areas', undefined);
		await page.getByRole('tab', { name: /Under the hood/ }).click();
		rememberScrollPosition();
		followNavigation('link', '/lessons/ignoring-files', undefined);
		await page.getByRole('tab', { name: /Must know/ }).click();

		followNavigation('popstate', '/lessons/three-areas', -1);

		await expect
			.element(page.getByRole('tab', { name: /Under the hood/ }))
			.toHaveAttribute('aria-selected', 'true');
	});
});
