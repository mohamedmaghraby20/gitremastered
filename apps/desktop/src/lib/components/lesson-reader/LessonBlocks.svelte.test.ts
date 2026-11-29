/**
 * LessonBlocks.svelte.test.ts
 * Component tests: each ":::name" marker in lesson Markdown shows up as its own block component.
 */

import { page } from 'vitest/browser';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import LessonBlocks from './LessonBlocks.svelte';

const everyBlock = [
	'Plain paragraph.',
	':::definitions',
	'- term: Staging area',
	'  area: staging',
	'  text: The next commit.',
	':::',
	':::try-it',
	'1. Run `git status`.',
	':::',
	':::careful',
	'Stage again after editing.',
	':::',
	':::sidenote',
	'A line from the book.',
	':::',
	':::compare',
	'today: "`git restore --staged`"',
	'book: "`git reset HEAD`"',
	':::',
	':::predict',
	'question: "What will git status show?"',
	'answer: "Two lists."',
	':::',
	':::graph',
	'caption: "main moves to the new commit"',
	'commits:',
	'  - id: A',
	'    message: Add README',
	'  - id: B',
	'    message: Add notes',
	'    parents: [A]',
	'branches:',
	'  main: B',
	'head: main',
	':::'
].join('\n');

describe('LessonBlocks', () => {
	it('shows plain Markdown as text', async () => {
		await render(LessonBlocks, { markdown: everyBlock });
		await expect.element(page.getByText('Plain paragraph.')).toBeVisible();
	});

	it('shows a definition row with its area swatch', async () => {
		await render(LessonBlocks, { markdown: everyBlock });
		await expect.element(page.getByRole('term')).toHaveTextContent('Staging area');
		await expect.element(page.getByRole('definition')).toHaveTextContent('The next commit.');
		const swatch = page.getByTestId('area-swatch');
		await expect.element(swatch).toHaveAttribute('data-area', 'staging');
	});

	it('shows "Try it" steps as a numbered list', async () => {
		await render(LessonBlocks, { markdown: everyBlock });
		const tryIt = page.getByRole('region', { name: 'Try it' });
		await expect.element(tryIt.getByRole('list')).toBeVisible();
	});

	it('draws a command as a terminal strip with a copy button and the reply as output', async () => {
		const markdown = [
			':::try-it',
			'1. Run `git --version`. Git prints `git version 2.55.0`.',
			':::'
		].join('\n');
		await render(LessonBlocks, { markdown });
		const tryIt = page.getByRole('region', { name: 'Try it' });
		await expect.element(tryIt.getByText('git --version', { exact: true })).toBeVisible();
		await expect
			.element(tryIt.getByRole('button', { name: 'Copy command: git --version' }))
			.toBeVisible();
		await expect.element(tryIt.getByText('Git prints')).toBeVisible();
		await expect.element(tryIt.getByText('git version 2.55.0')).toBeVisible();
	});

	it('draws picture labels in "Try it" like the picture, without "you"', async () => {
		const markdown = [
			':::try-it',
			'1. Run `git log`. The picture shows a `HEAD · you` pin on `branch main`.',
			':::'
		].join('\n');
		await render(LessonBlocks, { markdown });
		const tryIt = page.getByRole('region', { name: 'Try it' });
		await expect.element(tryIt.getByText('HEAD', { exact: true })).toBeVisible();
		await expect.element(tryIt.getByText('main', { exact: true })).toBeVisible();
		await expect.element(tryIt.getByText(/you/)).not.toBeInTheDocument();
	});

	it('draws a console block as a small terminal window with the folder path', async () => {
		const markdown = ['```console', '$ git log --oneline', 'dfeb9e0 Add bread recipe', '```'].join(
			'\n'
		);
		await render(LessonBlocks, { markdown });
		await expect.element(page.getByText('~/practice/project')).toBeVisible();
		await expect.element(page.getByText('dfeb9e0')).toHaveClass('terminal-hash');
	});

	it('labels the careful note and the sidenote', async () => {
		await render(LessonBlocks, { markdown: everyBlock });
		const carefulNote = page.getByRole('note', { name: 'Careful' });
		const sidenote = page.getByRole('note', { name: 'From Pro Git' });
		await expect.element(carefulNote.getByText('Stage again after editing.')).toBeVisible();
		await expect.element(sidenote.getByText('A line from the book.')).toBeVisible();
	});

	it('shows the "Use today / In the book" comparison side by side', async () => {
		await render(LessonBlocks, { markdown: everyBlock });
		const comparison = page.getByRole('region', { name: 'Use today and in the book' });
		await expect.element(comparison.getByText('Use today')).toBeVisible();
		await expect.element(comparison.getByText('git restore --staged')).toBeVisible();
		await expect.element(comparison.getByText('In the book')).toBeVisible();
		await expect.element(comparison.getByText('git reset HEAD')).toBeVisible();
	});

	it('hides the answer of a "Think first" question until asked', async () => {
		await render(LessonBlocks, { markdown: everyBlock });
		const question = page.getByRole('region', { name: 'Think first' });
		await expect.element(question.getByText('What will git status show?')).toBeVisible();
		await expect.element(question.getByText('Two lists.')).not.toBeVisible();

		const showButton = question.getByRole('button', { name: 'Show answer' });
		await expect.element(showButton).toHaveAttribute('aria-expanded', 'false');
		await showButton.click();

		await expect.element(question.getByText('Two lists.')).toBeVisible();
		const hideButton = question.getByRole('button', { name: 'Hide answer' });
		await expect.element(hideButton).toHaveAttribute('aria-expanded', 'true');
	});

	it('draws a commit diagram with its labels, caption and a description', async () => {
		await render(LessonBlocks, { markdown: everyBlock });
		const diagram = page.getByRole('img', { name: /Commits, oldest first/ });
		await expect.element(diagram).toBeVisible();
		await expect.element(page.getByTestId('graph-commit')).toHaveLength(2);
		await expect.element(page.getByText(/^HEAD/).first()).toBeVisible();
		await expect.element(page.getByText('main moves to the new commit')).toBeVisible();
	});
});
