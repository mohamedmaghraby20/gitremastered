/**
 * render-terminal-window.ts
 * Draws fenced terminal output (a ```console block) as a small terminal window: a title bar
 * with the practice folder path, "$ " lines as prompt lines, everything else as dim output,
 * and commit hashes in Git's yellow. Never a plain grey box (docs/DESIGN.md, "Output block").
 */

import { escapeHtml } from './escape-html.ts';

/** The path shown in the title bar: where the lessons' practice folder lives. */
export const terminalWindowTitle = '~/practice/project';

/**
 * Finds a commit hash at the start of an output line, after the drawing characters of
 * `git log --graph` and an optional "commit " word. Seven or more hex digits followed by a space.
 * Group 1 is the text before the hash, group 2 the hash.
 */
const leadingHashPattern = /^([*|\\/ _]*(?:commit )?)([0-9a-f]{7,40})(?=\s|$)/;

/**
 * Writes one output line, coloring a leading commit hash.
 * @param line - one line of Git's output
 * @returns the line as HTML
 */
function renderOutputLine(line: string): string {
	const match = leadingHashPattern.exec(line);
	const looksLikeHash = match !== null && /\d/.test(match[2]);
	if (match === null || !looksLikeHash) {
		return escapeHtml(line);
	}
	const beforeHash = escapeHtml(match[1]);
	const hash = escapeHtml(match[2]);
	const afterHash = escapeHtml(line.slice(match[0].length));
	return `${beforeHash}<span class="terminal-hash">${hash}</span>${afterHash}`;
}

/**
 * Writes one line of the block: a prompt line when it starts with "$ " (screen readers hear
 * "Command:" before it), output otherwise.
 * @param line - one line of the block
 * @returns the line as HTML
 */
function renderLine(line: string): string {
	if (line.startsWith('$ ')) {
		const command = escapeHtml(line.slice(2));
		return (
			'<div class="terminal-line">' +
			`<span class="terminal-prompt" aria-hidden="true">❯</span> ` +
			`<span class="sr-only">Command: </span>${command}</div>`
		);
	}
	const content = line === '' ? '&nbsp;' : renderOutputLine(line);
	return `<div class="terminal-line terminal-output">${content}</div>`;
}

/**
 * Draws the text of a terminal block as a terminal window.
 * @param blockText - the text inside the fence, lines starting with "$ " are commands
 * @returns the window as HTML
 */
export function renderTerminalWindow(blockText: string): string {
	const lines = blockText.replace(/\n$/, '').split('\n');
	const screen = lines.map(renderLine).join('');
	return (
		'<figure class="terminal-window">' +
		'<div class="terminal-window-bar" aria-hidden="true"><i></i><i></i><i></i></div>' +
		`<figcaption class="terminal-window-title">${terminalWindowTitle}</figcaption>` +
		`<div class="terminal-screen">${screen}</div>` +
		'</figure>'
	);
}
