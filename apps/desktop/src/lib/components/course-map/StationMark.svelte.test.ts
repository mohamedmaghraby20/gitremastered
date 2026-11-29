/**
 * StationMark.svelte.test.ts
 * Component tests for the lesson progress mark: three looks, always with words for screen readers.
 */

import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import StationMark from './StationMark.svelte';

describe('StationMark', () => {
	it('says "done" for a finished lesson and draws an inked dot', async () => {
		await render(StationMark, { status: 'done' });
		await expect.element(page.getByText('done')).toBeInTheDocument();
		await expect.element(page.getByTestId('station-mark')).toHaveAttribute('data-status', 'done');
	});

	it('says "current lesson" for the open lesson', async () => {
		await render(StationMark, { status: 'current' });
		await expect.element(page.getByText('current lesson')).toBeInTheDocument();
	});

	it('says "not started" for a lesson not begun, drawn as a hollow dot', async () => {
		await render(StationMark, { status: 'todo' });
		await expect.element(page.getByText('not started')).toBeInTheDocument();
		await expect.element(page.getByTestId('station-mark')).toHaveClass('bg-transparent');
	});
});
