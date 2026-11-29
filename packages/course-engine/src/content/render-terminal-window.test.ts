/**
 * render-terminal-window.test.ts
 * Tests for drawing fenced terminal output as a small terminal window.
 */

import { describe, expect, it } from 'vitest';
import { renderMarkdown } from './render-markdown.ts';
import { renderTerminalWindow, terminalWindowTitle } from './render-terminal-window.ts';

describe('renderTerminalWindow', () => {
	it('puts the practice folder path in the title bar', () => {
		const html = renderTerminalWindow('$ git status');
		expect(html).toContain(
			`<figcaption class="terminal-window-title">${terminalWindowTitle}</figcaption>`
		);
	});

	it('draws a "$ " line as a prompt line with the arrow', () => {
		const html = renderTerminalWindow('$ git log --oneline');
		expect(html).toContain(
			'<span class="terminal-prompt" aria-hidden="true">❯</span> ' +
				'<span class="sr-only">Command: </span>git log --oneline'
		);
	});

	it('draws other lines as dim output', () => {
		const html = renderTerminalWindow('$ git status\nnothing to commit');
		expect(html).toContain('<div class="terminal-line terminal-output">nothing to commit</div>');
	});

	it('colors a 7-character commit hash at the start of an output line', () => {
		const html = renderTerminalWindow('$ git log --oneline\ndfeb9e0 Add bread recipe');
		expect(html).toContain('<span class="terminal-hash">dfeb9e0</span> Add bread recipe');
	});

	it('colors the hash after the graph characters of git log --graph', () => {
		const html = renderTerminalWindow('$ git log --graph\n| * 6431167 Add blueberries');
		expect(html).toContain('| * <span class="terminal-hash">6431167</span> Add blueberries');
	});

	it('leaves ordinary words alone, even when they only use the letters a to f', () => {
		const html = renderTerminalWindow('$ ls\nfaceded notes');
		expect(html).not.toContain('terminal-hash');
	});

	it('escapes HTML in commands and output', () => {
		const html = renderTerminalWindow('$ echo "<b>"\n<<<<<<< HEAD');
		expect(html).toContain('&lt;b&gt;');
		expect(html).toContain('&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD');
	});
});

describe('renderMarkdown fenced blocks', () => {
	it('draws a console block as a terminal window', () => {
		const html = renderMarkdown('```console\n$ git status\n```');
		expect(html).toContain('class="terminal-window"');
	});

	it('leaves other code blocks as plain code', () => {
		const html = renderMarkdown('```js\nlet a = 1;\n```');
		expect(html).toContain('<pre>');
		expect(html).not.toContain('terminal-window');
	});
});
