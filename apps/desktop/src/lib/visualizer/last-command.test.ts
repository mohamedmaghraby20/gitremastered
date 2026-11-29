/**
 * last-command.test.ts
 * Tests for choosing which Files arrow lights up after a command.
 */

import { describe, expect, it } from 'vitest';
import { findFilesArrow } from './last-command';

describe('findFilesArrow', () => {
	it('lights "add" for git add and git stage', () => {
		expect(findFilesArrow('git add notes.txt')).toBe('add');
		expect(findFilesArrow('  git stage .')).toBe('add');
	});

	it('lights "commit" for git commit', () => {
		expect(findFilesArrow('git commit -m "Save"')).toBe('commit');
	});

	it('lights nothing for other commands or when nothing ran', () => {
		expect(findFilesArrow('git status')).toBeNull();
		expect(findFilesArrow('ls')).toBeNull();
		expect(findFilesArrow(null)).toBeNull();
		expect(findFilesArrow(undefined)).toBeNull();
	});
});
