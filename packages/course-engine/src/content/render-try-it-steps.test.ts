/**
 * render-try-it-steps.test.ts
 * Tests for drawing a "Try it" block: commands as terminal strips, Git's reply as output,
 * picture labels drawn like the picture.
 */

import { describe, expect, it } from 'vitest';
import { countTryItSteps, renderTryItSteps } from './render-try-it-steps.ts';

describe('renderTryItSteps', () => {
	it('draws a command as a terminal strip with a copy button', () => {
		const html = renderTryItSteps('1. Run `git status`.');
		expect(html).toContain('<div class="try-command">');
		expect(html).toContain('<code>git status</code>');
		expect(html).toContain('data-copy-command="git status"');
		expect(html).toContain('aria-label="Copy command: git status"');
		expect(html).toContain('aria-label="Try in terminal: git status"');
		expect(html).toContain('data-try-command="git status"');
	});

	it('drops the "Run" and leaves no sentence when the step is only a command', () => {
		const html = renderTryItSteps('1. Run `git status`.');
		expect(html).not.toContain('class="try-say"');
	});

	it('keeps the sentence that comes before the command', () => {
		const html = renderTryItSteps('1. Check the history: `git log --oneline`.');
		expect(html).toContain('<p class="try-say">Check the history:</p>');
	});

	it('draws Git\'s reply after "Git prints" as plain output, not a command', () => {
		const html = renderTryItSteps('1. Run `git --version`. Git prints `git version 2.55.0`.');
		expect(html).toContain('<span class="try-output-label">Git prints</span>');
		expect(html).toContain('<code>git version 2.55.0</code>');
		expect(html).not.toContain('data-copy-command="git version 2.55.0"');
	});

	it('lifts several commands of one step in order, dropping "then"', () => {
		const html = renderTryItSteps('1. Stage it: `git add a.txt`, then `git commit -m "Add a"`.');
		const addPosition = html.indexOf('data-copy-command="git add a.txt"');
		const commitPosition = html.indexOf('data-copy-command="git commit -m &quot;Add a&quot;"');
		expect(addPosition).toBeGreaterThan(-1);
		expect(commitPosition).toBeGreaterThan(addPosition);
		expect(html).toContain('<p class="try-say">Stage it:</p>');
	});

	it('keeps the sentences after a command in their place', () => {
		const html = renderTryItSteps('1. Run `git log`. In the picture, a station appears.');
		expect(html.indexOf('git log')).toBeLessThan(html.indexOf('In the picture'));
	});

	it('draws HEAD → main as a highlight label and a branch label', () => {
		const html = renderTryItSteps('1. Run `git log`. The picture shows `HEAD → main`.');
		expect(html).toContain(
			'<span class="picture-head">HEAD</span> → <span class="picture-branch">main</span>'
		);
	});

	it('draws a branch name as an outlined branch label', () => {
		const html = renderTryItSteps('1. Run `git log`. A `branch main` tag sits on it.');
		expect(html).toContain('<span class="picture-branch">main</span>');
	});

	it('draws a branch name followed by the word label as an outlined branch label', () => {
		const html = renderTryItSteps('1. Run `git log`. The `try-strong` label sits on it.');
		expect(html).toContain('<span class="picture-branch">try-strong</span>');
	});

	it('leaves a file name as ordinary inline code', () => {
		const html = renderTryItSteps('1. Open `tea.txt` in the editor.');
		expect(html).toContain('<code>tea.txt</code>');
		expect(html).not.toContain('try-command');
	});

	it('does not lift a command-like word in the middle of a sentence', () => {
		const html = renderTryItSteps('1. The `git log` output is long.');
		expect(html).not.toContain('try-command');
	});

	it('keeps course links inside the sentences', () => {
		const html = renderTryItSteps('1. Read the [branch](term:branch) page.');
		expect(html).toContain('class="course-link"');
	});

	it('numbers the steps as an ordered list', () => {
		const html = renderTryItSteps('1. Run `git a`.\n2. Run `git b`.');
		expect(html).toContain('<ol class="try-steps">');
		expect(html.match(/<li class="try-step">/g)).toHaveLength(2);
	});

	it('shows text before the list as ordinary lesson text', () => {
		const html = renderTryItSteps('Do this now.\n\n1. Run `git a`.');
		expect(html).toContain('<p>Do this now.</p>');
	});

	it('keeps a code block inside a step instead of dropping it', () => {
		const html = renderTryItSteps('1. Look at this:\n\n   ```\n   hello\n   ```');
		expect(html).toContain('hello');
	});

	it('never glues two paragraphs of one step together', () => {
		const html = renderTryItSteps('1. First part.\n\n   Second part.');
		expect(html).toContain('First part.');
		expect(html).toContain('Second part.');
		expect(html).not.toContain('part.Second');
	});

	it('counts the steps from the numbered list', () => {
		expect(countTryItSteps('Intro.\n\n1. Run `git a`.\n2. Run `git b`.')).toBe(2);
		expect(countTryItSteps('No steps here.')).toBe(0);
	});
});
