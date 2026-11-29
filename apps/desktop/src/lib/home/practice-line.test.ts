/**
 * practice-line.test.ts
 * Tests for the one quiet line about the practice repository on the home screen.
 */

import { describe, expect, it } from 'vitest';
import type { RepoSnapshot } from '@gitremastered/course-engine/types/repo-snapshot';
import { describePracticeLine } from './practice-line';

/**
 * Builds a snapshot with only the parts the line reads.
 * @param parts - the fields to set
 * @returns a snapshot (the other fields are empty)
 */
function snapshotWith(parts: Partial<RepoSnapshot>): RepoSnapshot {
	return {
		commits: [],
		head: { kind: 'branch', branchName: 'main', commitId: null },
		stagedFiles: [],
		modifiedFiles: [],
		untrackedFiles: [],
		...parts
	} as RepoSnapshot;
}

/**
 * Builds a commit that only says whether Git still reaches it.
 * @param isReachable - false for a commit only the reflog remembers
 * @returns the commit
 */
function commitWith(isReachable: boolean): RepoSnapshot['commits'][number] {
	return { isReachable } as RepoSnapshot['commits'][number];
}

describe('describePracticeLine', () => {
	it('counts changed files, staged files and commits on the branch', () => {
		const snapshot = snapshotWith({
			commits: [commitWith(true), commitWith(true), commitWith(false)],
			modifiedFiles: [{ path: 'a.txt', changeKind: 'modified', oldPath: null }],
			untrackedFiles: ['b.txt'],
			stagedFiles: [{ path: 'c.txt', changeKind: 'added', oldPath: null }]
		});

		expect(describePracticeLine(snapshot)).toBe(
			'Practice repo · 2 changed · 1 staged · 2 commits on main'
		);
	});

	it('says "1 commit" for a single commit', () => {
		const snapshot = snapshotWith({ commits: [commitWith(true)] });

		expect(describePracticeLine(snapshot)).toBe(
			'Practice repo · 0 changed · 0 staged · 1 commit on main'
		);
	});

	it('says HEAD is detached when no branch is checked out', () => {
		const snapshot = snapshotWith({
			commits: [commitWith(true)],
			head: { kind: 'detached', commitId: 'abc' }
		});

		expect(describePracticeLine(snapshot)).toContain('1 commit, HEAD detached');
	});
});
