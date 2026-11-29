/**
 * ChallengesSection.svelte.test.ts
 * Component tests for the lesson's challenges, with the pilot's real challenges: one tab per
 * challenge with its level and state, starting another challenge from its tab, and the active
 * challenge's goals.
 */

import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { getLesson } from '$lib/content/course-content';
import ChallengesSection from './ChallengesSection.svelte';

const pilotChallenges = getLesson('three-areas')?.challenges ?? [];

/**
 * Shows the pilot's challenges with the given state.
 * @param activeChallengeId - the challenge the practice project is set up for
 * @param finishedChallengeIds - the challenges already done
 * @returns the start handler, to check what it was called with
 */
async function renderPilotChallenges(
	activeChallengeId: string,
	finishedChallengeIds: string[]
): Promise<ReturnType<typeof vi.fn>> {
	const onstart = vi.fn();
	await render(ChallengesSection, {
		challenges: pilotChallenges,
		activeChallengeId,
		finishedChallengeIds,
		snapshot: null,
		onstart,
		onreset: () => Promise.resolve(),
		oncomplete: vi.fn()
	});
	return onstart;
}

describe('ChallengesSection', () => {
	it('shows one tab per challenge, easy to hard, with states in words', async () => {
		await renderPilotChallenges('release-notes', ['two-commits']);

		await expect.element(page.getByRole('heading', { name: 'Challenges' })).toBeVisible();
		const tabs = page.getByRole('tab').elements();
		expect(tabs).toHaveLength(3);
		expect(tabs[0].textContent).toContain('1 · Easy');
		expect(tabs[0].textContent).toContain('in progress');
		expect(tabs[0].getAttribute('aria-selected')).toBe('true');
		expect(tabs[1].textContent).toContain('done');
		await expect
			.element(page.getByRole('heading', { level: 3, name: pilotChallenges[0].title }))
			.toBeVisible();
	});

	it('starts another challenge when its tab is picked, not when arrowed past', async () => {
		const onstart = await renderPilotChallenges('release-notes', []);

		const firstTab = page.getByRole('tab').first();
		await firstTab.click();
		expect(onstart).not.toHaveBeenCalled();

		await userEvent.keyboard('{ArrowRight}');
		expect(onstart).not.toHaveBeenCalled();
		await userEvent.keyboard('{Enter}');

		expect(onstart).toHaveBeenCalledWith('two-commits');
	});

	it('shows the active challenge goals under the list, with its number and level', async () => {
		await renderPilotChallenges('unstage-secret', []);

		const activePanel = page.getByRole('region', { name: 'Active challenge' });
		await expect.element(activePanel).toBeVisible();
		await expect.element(page.getByText('Challenge 3 · Hard')).toBeVisible();
		await expect.element(page.getByRole('tabpanel')).toBeVisible();
		await expect.element(page.getByText(/secrets.env is out of the staging area/)).toBeVisible();
	});
});
