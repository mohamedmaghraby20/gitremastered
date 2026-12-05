/**
 * hero-script.ts
 * The short lesson the hero terminal plays on its own, and the "next" command it suggests
 * when the visitor types: add, commit, branch, edit, commit, switch back, merge, log.
 */

import { isAncestor, type ToyRepository } from './toy-repository.ts';

/**
 * Picks the command that moves the story forward: add, commit, branch, edit, commit, switch back, merge, log.
 * @param repository - the current repository
 * @returns the command to suggest
 */
export function suggestNextCommand(repository: ToyRepository): string {
	const fileNames = Object.keys(repository.files);
	const working = fileNames.find((file) => repository.files[file] === 'working');
	const hasStaged = fileNames.some((file) => repository.files[file] === 'staged');
	const { branches, head } = repository;
	if (working) {
		return `git add ${working}`;
	}
	if (hasStaged) {
		return head === 'main' ? 'git commit -m "Update README"' : 'git commit -m "Add login form"';
	}
	if (Object.keys(branches).length === 1) {
		return 'git switch -c login-form';
	}
	if (head !== 'main' && branches[head] === branches.main) {
		return 'echo "form" >> login.html';
	}
	if (head !== 'main') {
		return 'git switch main';
	}
	const featureTip = branches['login-form'];
	if (featureTip && !isAncestor(repository, featureTip, branches.main)) {
		return 'git merge login-form';
	}
	return 'git log --oneline';
}

/** The lesson the hero terminal types on its own, in order. */
export const heroScript = [
	'git status',
	'git add README.md',
	'git commit -m "Update README"',
	'git switch -c login-form',
	'echo "form" >> login.html',
	'git add login.html',
	'git commit -m "Add login form"',
	'git switch main',
	'git merge login-form',
	'git log --oneline'
];
