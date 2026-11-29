/**
 * panel-summaries.ts
 * The short summaries shown in the headers of the lesson screen's folding panels, like
 * "2 changed · 1 staged" for Files and "6 commits on main" for History. Pure logic.
 */

import type { RepoSnapshot } from '@gitremastered/course-engine/types/repo-snapshot';
import { describeUpstream } from './work-state';

/**
 * Summarizes the Files panel: how many files changed in the working tree and how many are staged.
 * @param snapshot - the repo state, or null while it loads
 * @returns e.g. "2 changed · 1 staged", or "" while there is no snapshot
 */
export function describeFilesSummary(snapshot: RepoSnapshot | null): string {
	if (snapshot === null) {
		return '';
	}
	const changedCount = snapshot.modifiedFiles.length + snapshot.untrackedFiles.length;
	const stagedCount = snapshot.stagedFiles.length;
	return `${changedCount} changed · ${stagedCount} staged`;
}

/**
 * Summarizes the History panel: how many commits are saved, where HEAD is, and how far the
 * branch is from the branch it follows on the remote.
 * Commits no branch reaches any more (after an amend or a reset) are not counted.
 * @param snapshot - the repo state, or null while it loads
 * @returns e.g. "6 commits on main", "6 commits on main · 2 ahead of origin/main",
 *          "1 commit, HEAD detached", or "" while there is no snapshot
 */
export function describeHistorySummary(snapshot: RepoSnapshot | null): string {
	if (snapshot === null) {
		return '';
	}
	const commitCount = snapshot.commits.filter((commit) => commit.isReachable).length;
	const commitWords = commitCount === 1 ? '1 commit' : `${commitCount} commits`;
	if (snapshot.head.kind === 'detached') {
		return `${commitWords}, HEAD detached`;
	}
	const branchText = `${commitWords} on ${snapshot.head.branchName}`;
	const upstreamText = describeUpstream(snapshot);
	return upstreamText === null ? branchText : `${branchText} · ${upstreamText}`;
}
