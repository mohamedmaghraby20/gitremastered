/**
 * toy-repository.ts
 * A tiny pretend repository for the hero terminal. It understands a handful of commands
 * (status, add, commit, switch, merge, log, and echo/touch to edit a file) so visitors can see
 * the three areas and the history change. It is not Git: the app runs the real thing.
 * Every function returns a new repository and never changes the one it was given.
 */

/** Where a file is: changed in the working tree, staged, or saved in the last commit. */
export type FileState = 'working' | 'staged' | 'clean';

/** One commit. Lane 0 is main; lane 1 is any other branch. */
export type ToyCommit = { id: string; message: string; lane: 0 | 1; parents: string[] };

/** One line printed in the terminal, with the kind that picks its color. */
export type TerminalLine = {
	text: string;
	kind: 'command' | 'note' | 'staged' | 'modified' | 'hash' | 'success';
};

export type ToyRepository = {
	files: Record<string, FileState>;
	commits: ToyCommit[];
	branches: Record<string, string>; // branch name → commit id
	head: string; // the current branch
	commitsMade: number; // feeds the fake hashes
};

/** The starting repository: two commits on main and an edited README. */
export function createStartingRepository(): ToyRepository {
	return {
		files: { 'README.md': 'working', 'app.js': 'clean' },
		commits: [
			{ id: 'a1f3c9e', message: 'Start project', lane: 0, parents: [] },
			{ id: '7d20b41', message: 'Add app.js', lane: 0, parents: ['a1f3c9e'] }
		],
		branches: { main: '7d20b41' },
		head: 'main',
		commitsMade: 2
	};
}

/**
 * Makes a short, stable fake hash from a counter, so each new commit gets its own id.
 * @param counter - how many commits have been made
 * @returns seven hex characters
 */
export function fakeHash(counter: number): string {
	return ((counter * 2654435761) >>> 0).toString(16).padStart(8, '0').slice(0, 7);
}

/** Splits a command into words, keeping "quoted text" as one word. */
function splitWords(command: string): string[] {
	return command.match(/"[^"]*"|\S+/g) ?? [];
}

/**
 * Adds a commit on the current branch and moves the branch to it.
 * @returns the new repository and the new commit's id
 */
function addCommit(
	repository: ToyRepository,
	message: string,
	parents: string[]
): { repository: ToyRepository; id: string } {
	const commitsMade = repository.commitsMade + 1;
	const id = fakeHash(commitsMade);
	const lane = repository.head === 'main' ? 0 : 1;
	return {
		id,
		repository: {
			...repository,
			commitsMade,
			commits: [...repository.commits, { id, message, lane, parents }],
			branches: { ...repository.branches, [repository.head]: id }
		}
	};
}

/**
 * Runs one command against the toy repository.
 * @param repository - the repository before the command
 * @param rawCommand - what the visitor typed
 * @returns the repository after the command and the lines to print (the command first)
 */
export function runToyCommand(
	repository: ToyRepository,
	rawCommand: string
): { repository: ToyRepository; output: TerminalLine[] } {
	const command = rawCommand.trim();
	const output: TerminalLine[] = [{ text: `❯ ${command}`, kind: 'command' }];
	const words = splitWords(command);
	if (words.length === 0) {
		return { repository, output: [] };
	}
	const editedFile = findEditedFile(words);
	if (editedFile) {
		return {
			repository: { ...repository, files: { ...repository.files, [editedFile]: 'working' } },
			output
		};
	}
	if (words[0] !== 'git') {
		output.push({ text: 'This one only knows Git. Try git status.', kind: 'note' });
		return { repository, output };
	}
	return runGitCommand(repository, words.slice(1), command, output);
}

/**
 * Finds the file an edit command changes: `touch notes.md` or `echo "text" >> notes.md`.
 * @param words - the command split into words
 * @returns the file name, or null when the command is not an edit
 */
function findEditedFile(words: string[]): string | null {
	if (words[0] === 'touch' && words.length === 2) {
		return words[1];
	}
	const arrowIndex = words.indexOf('>>');
	if (words[0] === 'echo' && arrowIndex > 0 && arrowIndex === words.length - 2) {
		return words[words.length - 1];
	}
	return null;
}

/**
 * Tells whether one commit is in the history of another (or is the same commit).
 * @param repository - the repository to search
 * @param ancestorId - the commit that may be older
 * @param commitId - the commit whose history is searched
 * @returns true when ancestorId is commitId or one of its parents, grandparents and so on
 */
export function isAncestor(
	repository: ToyRepository,
	ancestorId: string,
	commitId: string
): boolean {
	const parentsById = new Map(repository.commits.map((commit) => [commit.id, commit.parents]));
	const toVisit = [commitId];
	const visited = new Set<string>();
	while (toVisit.length > 0) {
		const current = toVisit.pop() as string;
		if (current === ancestorId) {
			return true;
		}
		if (!visited.has(current)) {
			visited.add(current);
			toVisit.push(...(parentsById.get(current) ?? []));
		}
	}
	return false;
}

/** Runs the git part of a command; split out of runToyCommand to keep each function short. */
function runGitCommand(
	repository: ToyRepository,
	gitWords: string[],
	command: string,
	output: TerminalLine[]
): { repository: ToyRepository; output: TerminalLine[] } {
	const [verb, argument, name] = gitWords;
	const files = { ...repository.files };

	if (verb === 'status') {
		const changed = Object.keys(files).filter((file) => files[file] !== 'clean');
		if (changed.length === 0) {
			output.push({ text: `On branch ${repository.head}, nothing to commit`, kind: 'note' });
		}
		for (const file of changed) {
			const isStaged = files[file] === 'staged';
			output.push({
				text: `  ${isStaged ? 'staged:  ' : 'modified:'} ${file}`,
				kind: isStaged ? 'staged' : 'modified'
			});
		}
		return { repository, output };
	}
	if (verb === 'add') {
		// Object.hasOwn, not "in": "in" also matches names every object inherits, like "constructor".
		if (argument !== '.' && !Object.hasOwn(files, argument ?? '')) {
			output.push({
				text: `fatal: pathspec '${argument ?? ''}' did not match any files`,
				kind: 'note'
			});
			return { repository, output };
		}
		const targets = argument === '.' ? Object.keys(files) : [argument];
		for (const file of targets) {
			if (files[file] === 'working') {
				files[file] = 'staged';
			}
		}
		return { repository: { ...repository, files }, output };
	}
	if (verb === 'commit') {
		return commitStaged(repository, command, output);
	}
	if (verb === 'switch') {
		return switchBranch(repository, argument, name, output);
	}
	if (verb === 'merge') {
		return mergeBranch(repository, argument, output);
	}
	if (verb === 'log') {
		for (const commit of [...repository.commits].reverse().slice(0, 4)) {
			output.push({ text: `${commit.id} ${commit.message}`, kind: 'hash' });
		}
		return { repository, output };
	}
	output.push({ text: 'Try status, add, commit, switch, merge or log.', kind: 'note' });
	return { repository, output };
}

/** Commits every staged file with the quoted message, or explains why it can't. */
function commitStaged(
	repository: ToyRepository,
	command: string,
	output: TerminalLine[]
): { repository: ToyRepository; output: TerminalLine[] } {
	const staged = Object.keys(repository.files).filter(
		(file) => repository.files[file] === 'staged'
	);
	if (staged.length === 0) {
		output.push({ text: 'Nothing staged. Run git add first.', kind: 'note' });
		return { repository, output };
	}
	const message = command.match(/"([^"]*)"/)?.[1] ?? 'Update';
	const committed = addCommit(repository, message, [repository.branches[repository.head]]);
	const files = { ...repository.files };
	for (const file of staged) {
		files[file] = 'clean';
	}
	output.push({ text: `[${repository.head} ${committed.id}] ${message}`, kind: 'hash' });
	return { repository: { ...committed.repository, files }, output };
}

/**
 * Merges a branch into the current one. Like Git, it says "Already up to date." when the branch's
 * commits are already in the current branch, and only makes a merge commit when there is new work.
 */
function mergeBranch(
	repository: ToyRepository,
	branchName: string | undefined,
	output: TerminalLine[]
): { repository: ToyRepository; output: TerminalLine[] } {
	const branchExists = branchName !== undefined && Object.hasOwn(repository.branches, branchName);
	const branchTip = branchExists ? repository.branches[branchName] : undefined;
	if (!branchName || !branchTip) {
		output.push({
			text: `merge: ${branchName ?? '(none)'} - not something we can merge`,
			kind: 'note'
		});
		return { repository, output };
	}
	const headTip = repository.branches[repository.head];
	if (isAncestor(repository, branchTip, headTip)) {
		output.push({ text: 'Already up to date.', kind: 'note' });
		return { repository, output };
	}
	const merged = addCommit(repository, `Merge ${branchName}`, [headTip, branchTip]);
	output.push({ text: "Merge made by the 'ort' strategy.", kind: 'success' });
	return { repository: merged.repository, output };
}

/** Handles `git switch -c <name>` (new branch) and `git switch <name>`. */
function switchBranch(
	repository: ToyRepository,
	argument: string | undefined,
	newName: string | undefined,
	output: TerminalLine[]
): { repository: ToyRepository; output: TerminalLine[] } {
	if (argument === '-c' && newName && Object.hasOwn(repository.branches, newName)) {
		output.push({ text: `fatal: a branch named '${newName}' already exists`, kind: 'note' });
		return { repository, output };
	}
	if (argument === '-c' && newName) {
		output.push({ text: `Switched to a new branch '${newName}'`, kind: 'note' });
		const branches = { ...repository.branches, [newName]: repository.branches[repository.head] };
		return { repository: { ...repository, branches, head: newName }, output };
	}
	if (argument && Object.hasOwn(repository.branches, argument)) {
		output.push({ text: `Switched to branch '${argument}'`, kind: 'note' });
		return { repository: { ...repository, head: argument }, output };
	}
	output.push({ text: `No branch called ${argument ?? '(none)'}.`, kind: 'note' });
	return { repository, output };
}
