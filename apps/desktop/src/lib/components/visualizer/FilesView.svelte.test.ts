/**
 * FilesView.svelte.test.ts
 * Component tests for the Files panel's cards: the arrow of the last command lights up,
 * long file names keep their full name as a tooltip, and the Repository card shows the
 * total and only the newest three commits; a stopped merge shows its banner.
 */

import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { Commit, RepoSnapshot } from '@gitremastered/course-engine/types/repo-snapshot';
import FilesView from './FilesView.svelte';

/**
 * Builds one commit.
 * @param index - a number that makes the ID and message unique
 * @returns the commit
 */
function commit(index: number): Commit {
	return {
		id: String(index).repeat(40).slice(0, 40),
		message: `Commit number ${index}`,
		parentIds: [],
		authorName: 'Student',
		authoredAt: '2026-11-25T10:00:00+00:00',
		isReachable: true,
		isSigned: false,
		changedPaths: []
	};
}

/**
 * Builds a snapshot with five commits and the given file lists.
 * @param changes - the fields to fill in
 * @returns the snapshot
 */
function snapshotWith(changes: Partial<RepoSnapshot>): RepoSnapshot {
	return {
		commits: [commit(5), commit(4), commit(3), commit(2), commit(1)],
		branches: [],
		tags: [],
		head: { kind: 'branch', branchName: 'main', commitId: commit(5).id },
		stagedFiles: [],
		modifiedFiles: [],
		untrackedFiles: [],
		committedFiles: [],
		conflictedFiles: [],
		operation: null,
		stashes: [],
		remotes: [],
		localConfig: [],
		answer: null,
		workingFileTexts: [],
		committedFileTexts: [],
		worktrees: [],
		submodules: [],
		sparseSkippedFiles: [],
		...changes
	};
}

describe('FilesView', () => {
	it('lights the "add" arrow right after git add', async () => {
		await render(FilesView, { snapshot: snapshotWith({}), lastCommandLine: 'git add notes.txt' });

		const addArrow = page.getByTitle('git add');
		const commitArrow = page.getByTitle('git commit');
		await expect.element(addArrow).toHaveAttribute('data-just-run', 'true');
		await expect.element(commitArrow).toHaveAttribute('data-just-run', 'false');
	});

	it('keeps a long file name whole in its tooltip', async () => {
		const longName = 'shopping-list-for-the-weekend.md';
		await render(FilesView, { snapshot: snapshotWith({ untrackedFiles: [longName] }) });

		const chip = page.getByRole('region', { name: 'Working tree' }).getByRole('listitem');
		await expect.element(chip).toHaveAttribute('title', `${longName} · new`);
	});

	it('shows the total and the newest three commits only', async () => {
		await render(FilesView, { snapshot: snapshotWith({}) });

		const repository = page.getByRole('region', { name: 'Repository' });
		await expect.element(repository.getByText('5', { exact: true })).toBeVisible();
		await expect.element(repository.getByText('Commit number 5')).toBeVisible();
		await expect.element(repository.getByText('Commit number 3')).toBeVisible();
		expect(repository.getByText('Commit number 2').elements()).toHaveLength(0);
	});

	it('marks a conflicted file in words and shows the merge banner', async () => {
		await render(FilesView, {
			snapshot: snapshotWith({
				operation: 'merge',
				conflictedFiles: ['app.js'],
				modifiedFiles: [{ path: 'app.js', changeKind: 'modified', oldPath: null }]
			})
		});

		await expect.element(page.getByText('conflict', { exact: true })).toBeVisible();
		const banner = page.getByTestId('operation-banner');
		await expect.element(banner.getByText('Merge stopped: 1 file has a conflict')).toBeVisible();
	});
});
