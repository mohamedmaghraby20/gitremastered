/**
 * landing-copy.ts
 * The landing page's lists of words: what each module teaches, who the course is for, and the
 * small samples drawn in the sections. Approved with the prototype (docs/website/landing-copy.md).
 * Headings and one-off sentences live in the section components themselves.
 */

/** One line per module of the Pro path, keyed by the module id in content/paths/pro-path.yaml. */
export const moduleSummaries: Record<string, string> = {
	orientation: 'Understand what Git is, set it up, look inside a repository',
	'daily-loop': 'Stage, commit, ignore, read diffs and history',
	'undo-and-fix': 'Restore, amend, revert and reset, and pick the right one',
	branching: 'Switch, merge, solve conflicts, stash',
	remotes: 'Connect to GitHub over SSH, fetch, push, tag releases',
	'working-in-a-team': 'Pull requests, code review, forks, rebasing',
	'history-mastery': 'Rewrite history, force push safely, blame, bisect',
	recovery: 'Recover lost work, remove a leaked secret',
	'professional-github': 'Branch protection, CODEOWNERS, Actions CI, the gh CLI',
	'make-git-yours': 'Config, hooks, attributes, signed commits',
	'modern-git': 'Worktrees, submodules, large repositories',
	'under-the-hood': 'Objects, refs, packfiles, plumbing commands',
	capstones: 'Rescue a messy repo, ship a team release, contribute to open source'
};

/** The four moves of every lesson; the bar fills one segment per move. */
export const lessonMoves = [
	{ title: 'Read', text: 'A short lesson in plain words, one idea at a time.' },
	{
		title: 'Type',
		text: 'Real commands in a real shell, in the lesson’s own practice repository.'
	},
	{ title: 'Prove', text: 'Challenges, easy to hard, that tick themselves from your repository.' },
	{ title: 'Keep', text: 'A quiz for every lesson, then one question a day on the home screen.' }
];

/** The feature cards in the dark "What's inside" band. Numbers come from the content at build time. */
export const insideFeatures = [
	{
		tag: 'terminal',
		title: 'A real shell',
		text: 'Git Bash on Windows, bash on macOS and Linux, with the Git you already have.'
	},
	{
		tag: 'files view',
		title: 'The three areas',
		text: 'Changes move from draft to highlighted to inked as you type.'
	},
	{
		tag: 'history map',
		title: 'Commits as a metro line',
		text: 'Follows HEAD and keeps what reset or amend left behind.'
	},
	{
		tag: 'challenges',
		title: 'Checked live',
		text: 'A checklist that reads your repository after every command.'
	},
	{
		tag: 'Ctrl K',
		title: 'Search everything',
		text: 'Lessons, {commands} command pages and {terms} glossary terms.'
	},
	{ tag: 'two paths', title: 'Pro or Book', text: 'By everyday task, or in Pro Git chapter order.' }
];

/**
 * Fills a feature card's {commands} and {terms} with the course's real counts.
 * One place for it, so the page and llms.txt can never fill them differently.
 * @param text - a feature's text from insideFeatures
 * @param counts - how many command pages and glossary terms the course has
 * @returns the text with the numbers in
 */
export function fillFeatureText(
	text: string,
	counts: { commandPageCount: number; glossaryTermCount: number }
): string {
	const withCommands = text.replace('{commands}', String(counts.commandPageCount));
	return withCommands.replace('{terms}', String(counts.glossaryTermCount));
}

/** The three "Start where you are" tabs; moduleIds pick which modules each one lists. */
export const learnerGroups = [
	{
		who: 'New to Git',
		hint: 'Never typed git commit',
		pitch:
			'Start at lesson one. You learn what Git is, the daily loop of stage and commit, and how to undo a mistake without panic.',
		moduleIds: ['orientation', 'daily-loop', 'undo-and-fix']
	},
	{
		who: 'Use Git every day',
		hint: 'Commit, push, hope',
		pitch:
			'Skip ahead. Rewrite history safely, get back work you thought was lost, and see how Git stores everything underneath.',
		moduleIds: ['history-mastery', 'recovery', 'modern-git', 'under-the-hood']
	},
	{
		who: 'Run a team repository',
		hint: 'Reviews, releases, rules',
		pitch:
			'Pull requests, code review, branch protection, CODEOWNERS and Actions, practised on real GitHub repositories in your account.',
		moduleIds: ['working-in-a-team', 'professional-github', 'capstones']
	}
];

/** The three lesson layers, shown as tabs. */
export const lessonLayers = [
	{
		tab: 'Must know',
		text: 'Git saves your work in two moves: first you pick what to save, then you save it.'
	},
	{
		tab: 'Under the hood',
		text: 'The staging area is a file called the index. git add writes a copy of your file into Git and records it there.'
	},
	{
		tab: 'Advanced',
		text: 'git add -p lets you stage part of a file, one change at a time, so one commit holds one idea.'
	}
];

/** The sample challenge drawn on the tilted card. */
export const sampleChallengeGoals = [
	{ goal: 'A branch called fix-typo exists', isDone: true },
	{ goal: 'fix-typo has a commit main does not', isDone: true },
	{ goal: 'main contains the fix', isDone: false },
	{ goal: 'History is linear', isDone: false }
];

/** The commands people copy in a panic, faded behind the statement. */
export const panicCommands = [
	{ text: 'git push --force    git reset --hard HEAD~3    git stash pop', indent: '2%' },
	{ text: 'git checkout -- .    git pull --rebase    git commit -am "fix"', indent: '38%' },
	{
		text: 'git rebase -i HEAD~5    git merge --abort    git push origin main --force',
		indent: '8%'
	},
	{ text: 'git reflog    git cherry-pick a1f3c9e    git reset HEAD~1', indent: '46%' },
	{ text: 'git commit -am "fix again"    git push -f    git stash drop', indent: '0%' },
	{ text: 'git rm -r --cached .    git add -A    git commit -m "wip"', indent: '30%' },
	{ text: 'git fetch --all    git reset --hard origin/main    git clean -fd', indent: '12%' },
	{ text: 'git revert HEAD    git commit --amend --no-edit    git push --force', indent: '50%' },
	{ text: 'git branch -D old    git switch -    git log --oneline --graph', indent: '4%' }
];

/**
 * The questions section. Each answer is plain text: search engines and AI answer engines read the
 * same words through the FAQ structured data (search-data.ts), so the page and the data always match.
 * Every fact comes from README.md. Approved 2026-12-05 (docs/website/landing-copy.md).
 */
export const frequentQuestions = [
	{
		question: 'Is GitRemastered free?',
		answer:
			'Yes. The app is free and open source. The app code is MIT licensed, and the lessons are CC BY-NC-SA 3.0, the same license as Pro Git.'
	},
	{
		question: 'What do I need to install first?',
		answer: 'Git. The GitHub lessons also need the GitHub CLI (gh), signed in with gh auth login.'
	},
	{
		question: 'Which systems does it run on?',
		answer: 'Windows, macOS (Apple chip and Intel) and Linux (AppImage and .deb).'
	},
	{
		question: 'Will the practice touch my own projects?',
		answer:
			"No. Each lesson gets its own practice repository in the app's data folder, and Git runs only there."
	},
	{
		question: 'Do I need a GitHub account?',
		answer: 'Only for the GitHub lessons, which use practice repositories in your own account.'
	},
	{
		question: 'How does it follow the Pro Git book?',
		answer:
			'Lessons follow Pro Git section by section, in three layers you can stop at: Must know, Under the hood and Advanced.'
	},
	{
		question: 'Do I have to take the lessons in order?',
		answer:
			'No, nothing is locked. Take the Pro path by everyday task, or the Book path in Pro Git chapter order.'
	},
	{
		question: 'Where is my progress saved?',
		answer: 'On your computer. It is kept across updates.'
	}
];

/** Turns the "What learners say" section on. Stays off until there are real stars and quotes. */
export const showLearnerQuotes = false;
