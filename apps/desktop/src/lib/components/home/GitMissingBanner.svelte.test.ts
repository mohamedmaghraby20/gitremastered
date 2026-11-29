/**
 * GitMissingBanner.svelte.test.ts
 * Component tests for the Home banner that shows only when Git is not installed.
 */

import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import GitMissingBanner from './GitMissingBanner.svelte';

describe('GitMissingBanner', () => {
	it('says Git is missing and links to the download page when the check fails', async () => {
		await render(GitMissingBanner, {
			findGitVersion: () => Promise.reject(new Error('Git not found'))
		});

		await expect
			.element(page.getByText("Git isn't installed. The practice terminal needs it."))
			.toBeVisible();
		await expect
			.element(page.getByRole('link', { name: 'Download Git' }))
			.toHaveAttribute('href', 'https://git-scm.com/downloads');
	});

	it('shows nothing when Git is found', async () => {
		await render(GitMissingBanner, { findGitVersion: () => Promise.resolve('2.55.0') });

		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(page.getByRole('status').elements()).toHaveLength(0);
	});
});
