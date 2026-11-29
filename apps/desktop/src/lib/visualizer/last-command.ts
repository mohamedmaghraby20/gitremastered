/**
 * last-command.ts
 * Works out which Files arrow should light up after a command: "add" after `git add` (or
 * `git stage`), "commit" after `git commit`. Pure logic, no screen code.
 */

/** The Files arrow that a command moves files along, or null for any other command. */
export type FilesArrowName = 'add' | 'commit' | null;

/**
 * Finds the Files arrow a command line moves files along.
 * @param commandLine - the last command the student ran, or null when none ran yet
 * @returns "add", "commit" or null
 */
export function findFilesArrow(commandLine: string | null | undefined): FilesArrowName {
	if (commandLine === null || commandLine === undefined) {
		return null;
	}
	const words = commandLine.trim().split(/\s+/);
	if (words[0] !== 'git') {
		return null;
	}
	if (words[1] === 'add' || words[1] === 'stage') {
		return 'add';
	}
	if (words[1] === 'commit') {
		return 'commit';
	}
	return null;
}
