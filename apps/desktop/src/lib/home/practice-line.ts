/**
 * practice-line.ts
 * The one quiet line about the practice repository on the home screen, like
 * "Practice repo · 2 changed · 1 staged · 6 commits on main", from the real snapshot.
 */

import type { RepoSnapshot } from '@gitremastered/course-engine/types/repo-snapshot';

/**
 * Describes where the practice repository stands, in one line.
 * @param snapshot - the practice repository's state
 * @returns the line: files changed (edited or new, not staged), files staged, and the commits
 *          Git still reaches, on the checked-out branch
 */
export function describePracticeLine(snapshot: RepoSnapshot): string {
	const changedCount = snapshot.modifiedFiles.length + snapshot.untrackedFiles.length;
	const stagedCount = snapshot.stagedFiles.length;
	const commitCount = snapshot.commits.filter((commit) => commit.isReachable).length;
	const commitWord = commitCount === 1 ? 'commit' : 'commits';
	const commitsText = `${commitCount} ${commitWord}`;
	const whereText =
		snapshot.head.kind === 'branch'
			? `${commitsText} on ${snapshot.head.branchName}`
			: `${commitsText}, HEAD detached`;
	return `Practice repo · ${changedCount} changed · ${stagedCount} staged · ${whereText}`;
}
