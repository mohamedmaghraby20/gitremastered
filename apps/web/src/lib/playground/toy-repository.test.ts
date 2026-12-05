/**
 * toy-repository.test.ts
 * Plays the hero script through the toy repository and checks each step lands where Git would.
 */

import { describe, expect, it } from 'vitest';
import { createStartingRepository, runToyCommand, type ToyRepository } from './toy-repository.ts';
import { heroScript, suggestNextCommand } from './hero-script.ts';

/** Runs commands one after another and returns the final repository. */
function runAll(commands: string[]): ToyRepository {
	let repository = createStartingRepository();
	for (const command of commands) {
		repository = runToyCommand(repository, command).repository;
	}
	return repository;
}

describe('runToyCommand', () => {
	it('stages and commits a file', () => {
		const staged = runAll(['git add README.md']);
		expect(staged.files['README.md']).toBe('staged');
		const committed = runAll(['git add README.md', 'git commit -m "Update README"']);
		expect(committed.files['README.md']).toBe('clean');
		expect(committed.commits).toHaveLength(3);
		expect(committed.commits[2].message).toBe('Update README');
	});

	it('refuses to commit with nothing staged and leaves the repository alone', () => {
		const start = createStartingRepository();
		const result = runToyCommand(start, 'git commit -m "Nothing"');
		expect(result.repository).toBe(start);
		expect(result.output[1].text).toContain('Nothing staged');
	});

	it('treats names every object inherits, like "constructor", as missing', () => {
		const start = createStartingRepository();
		expect(runToyCommand(start, 'git switch constructor').repository.head).toBe(start.head);
		expect(runToyCommand(start, 'git add toString').repository).toBe(start);
		expect(runToyCommand(start, 'git merge toString').repository).toBe(start);
		expect(runToyCommand(start, 'git switch -c constructor').repository.head).toBe('constructor');
	});

	it('plays the whole hero script into a merged history', () => {
		const end = runAll(heroScript);
		expect(end.head).toBe('main');
		expect(end.commits.at(-1)?.parents).toHaveLength(2);
		expect(end.branches.main).toBe(end.commits.at(-1)?.id);
		expect(end.commits.some((commit) => commit.lane === 1)).toBe(true);
	});

	it('says "Already up to date." instead of merging twice or merging a branch with no new work', () => {
		const sameTip = runAll(['git switch -c x', 'git switch main', 'git merge x']);
		expect(sameTip.commits).toHaveLength(2);
		const mergedTwice = runAll([...heroScript, 'git merge login-form']);
		expect(mergedTwice.commits).toHaveLength(runAll(heroScript).commits.length);
	});

	it('refuses to create a branch that already exists', () => {
		const result = runToyCommand(runAll(['git switch -c login-form']), 'git switch -c main');
		expect(result.repository.head).toBe('login-form');
		expect(result.output[1].text).toContain('already exists');
	});

	it('edits a file only with touch <file> or echo ... >> <file>', () => {
		expect(runAll(['touch notes.md']).files['notes.md']).toBe('working');
		expect(runAll(['echo "hi" >> notes.md']).files['notes.md']).toBe('working');
		expect(Object.keys(runAll(['echo "hi"']).files)).toEqual(['README.md', 'app.js']);
	});

	it('answers commands it does not know', () => {
		const result = runToyCommand(createStartingRepository(), 'ls');
		expect(result.output[1].kind).toBe('note');
	});
});

describe('suggestNextCommand', () => {
	it('walks the same story as the hero script', () => {
		let repository = createStartingRepository();
		const suggested: string[] = [];
		for (let step = 0; step < 8; step++) {
			const command = suggestNextCommand(repository);
			suggested.push(command);
			repository = runToyCommand(repository, command).repository;
		}
		expect(suggested).toEqual([
			'git add README.md',
			'git commit -m "Update README"',
			'git switch -c login-form',
			'echo "form" >> login.html',
			'git add login.html',
			'git commit -m "Add login form"',
			'git switch main',
			'git merge login-form'
		]);
		expect(suggestNextCommand(repository)).toBe('git log --oneline');
	});
});
