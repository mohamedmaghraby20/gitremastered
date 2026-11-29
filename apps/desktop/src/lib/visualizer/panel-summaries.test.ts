/**
 * panel-summaries.test.ts
 * Tests for the one-line summaries in the Files and History panel headers.
 */

import { describe, expect, it } from 'vitest';
import type { Commit, RepoSnapshot } from '@gitremastered/course-engine/types/repo-snapshot';
import { describeFilesSummary, describeHistorySummary } from './panel-summaries';

/**
 * Builds a snapshot: an empty repo on main, with the given changes.
 * @param changes - the fields to fill in
 * @returns the snapshot
 */
function snapshotWith(changes: Partial<RepoSnapshot>): RepoSnapshot {
	return {
		commits: [],
		branches: [],
		tags: [],
		head: { kind: 'branch', branchName: 'main', commitId: null },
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

/**
 * Builds one commit.
 * @param id - the commit ID
 * @param isReachable - false for a commit only the reflog remembers
 * @returns the commit
 */
function commit(id: string, isReachable = true): Commit {
	return {
		id,
		message: `Commit ${id}`,
		parentIds: [],
		authorName: 'Ada',
		authoredAt: '2026-01-01T00:00:00Z',
		isReachable,
		isSigned: false,
		changedPaths: []
	};
}

describe('describeFilesSummary', () => {
	it('is empty while there is no snapshot', () => {
		expect(describeFilesSummary(null)).toBe('');
	});

	it('counts edited and new files as changed, and staged files apart', () => {
		const snapshot = snapshotWith({
			modifiedFiles: [{ path: 'a.txt', changeKind: 'modified', oldPath: null }],
			untrackedFiles: ['b.txt'],
			stagedFiles: [{ path: 'c.txt', changeKind: 'added', oldPath: null }]
		});
		expect(describeFilesSummary(snapshot)).toBe('2 changed · 1 staged');
	});
});

describe('describeHistorySummary', () => {
	it('is empty while there is no snapshot', () => {
		expect(describeHistorySummary(null)).toBe('');
	});

	it('names the branch and skips commits no branch reaches', () => {
		const snapshot = snapshotWith({ commits: [commit('a1'), commit('b2'), commit('c3', false)] });
		expect(describeHistorySummary(snapshot)).toBe('2 commits on main');
	});

	it('adds how far the branch is from the one it follows', () => {
		const snapshot = snapshotWith({
			commits: [commit('a1')],
			head: { kind: 'branch', branchName: 'main', commitId: 'a1' },
			branches: [
				{
					name: 'main',
					commitId: 'a1',
					isRemote: false,
					upstream: 'origin/main',
					ahead: 2,
					behind: 0
				}
			]
		});
		expect(describeHistorySummary(snapshot)).toBe('1 commit on main · 2 ahead of origin/main');
	});

	it('says one commit in the singular', () => {
		expect(describeHistorySummary(snapshotWith({ commits: [commit('a1')] }))).toBe(
			'1 commit on main'
		);
	});

	it('says when HEAD is detached', () => {
		const snapshot = snapshotWith({
			commits: [commit('a1')],
			head: { kind: 'detached', commitId: 'a1' }
		});
		expect(describeHistorySummary(snapshot)).toBe('1 commit, HEAD detached');
	});
});
