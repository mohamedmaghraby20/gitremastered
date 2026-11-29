/**
 * render-try-it-steps.ts
 * Draws the Markdown of a ":::try-it" block as numbered steps (docs/DESIGN.md, "Try it" steps).
 *
 * Lesson Markdown marks everything with the same backticks, so this file sorts each inline
 * code span by what it is:
 * - a command (starts with a command word, sits where a command goes: after "Run", "then",
 *   a colon or a sentence start) becomes a dark terminal strip with a copy button;
 * - Git's reply (directly after "Git prints", "Git answers", ...) becomes plain output
 *   under a "Git prints" label;
 * - a picture label (`HEAD · you`, `HEAD → main`, `branch main`) is drawn like the picture:
 *   a small highlight label or an outlined branch label;
 * - anything else (a file name, a setting) stays inline code.
 *
 * The step keeps its reading order: sentence, strip, output, sentence, and so on.
 * Only our own bundled lesson files go through here.
 */

import type { Token, Tokens } from 'marked';
import { escapeHtml } from './escape-html.ts';
import { courseMarked } from './render-markdown.ts';

/** One piece of a step, in reading order. */
type StepPart =
	| { kind: 'sentence'; markdown: string }
	| { kind: 'command'; text: string }
	| { kind: 'output'; text: string };

/** The first words that make a code span a command the student types. */
const commandWords = new Set([
	'git',
	'gh',
	'cat',
	'echo',
	'printf',
	'ls',
	'cd',
	'mkdir',
	'touch',
	'rm',
	'mv',
	'cp',
	'pwd',
	'curl',
	'ssh',
	'ssh-keygen',
	'ssh-add',
	'grep',
	'sed',
	'head',
	'tail',
	'brew',
	'sudo',
	'npm',
	'node',
	'python',
	'ln',
	'chmod',
	'tree',
	'wc',
	'sort',
	'which',
	'printenv',
	'env',
	'export'
]);

/** Words that introduce a command and leave the sentence when the command moves to its strip. */
const trailingConnectorPattern = /(?:^|[\s,])(?:Now|Then|then|Run|run|Type|type)\s*$/;

/** What may stand right before a command: nothing, a sentence end, a colon, or "Run" / "then". */
const commandPositionPattern = /(?:^|[.!?:]|(?:^|\s)(?:Run|run|Type|type|Then|then|Now))$/;

/** "Git prints", "Git answers", ...: the words that say the next code span is Git's reply. */
const outputCuePattern =
	/(?:^|[.!?]\s+)Git (?:now )?(?:prints|answers|says|shows|lists|reports|replies)(?: the (?:new )?line| a line)?\s*:?\s*$/;

/** The cue sentence itself, so it can be cut away once its output has its own row. */
const outputCueSentencePattern = /(?:^|(?<=[.!?]\s+))Git [^.!?]*$/;

/** The copy icon (two sheets), drawn inline so the button needs no icon font. */
/** The "Try in terminal" button's icon: a small terminal prompt. */
const tryIconSvg =
	'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" ' +
	'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
	'<path d="m5 8 4 4-4 4"/><path d="M12 16h7"/></svg>';

const copyIconSvg =
	'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" ' +
	'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
	'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>';

/**
 * Draws a picture label the way the picture draws it, or says the code is not a label.
 * @param codeText - the text between the backticks
 * @param textAfter - the text written right after the code span
 * @returns the label as HTML, or null when the code is not a picture label
 */
function drawPictureLabel(codeText: string, textAfter: string): string | null {
	const headMatch = /^HEAD(?: · you| → (\S+))?$/.exec(codeText);
	if (headMatch !== null) {
		const headLabel = '<span class="picture-head">HEAD</span>';
		const branchName = headMatch[1];
		if (branchName === undefined) {
			return headLabel;
		}
		return `${headLabel} → <span class="picture-branch">${escapeHtml(branchName)}</span>`;
	}
	const branchMatch = /^branch (\S+)$/.exec(codeText);
	if (branchMatch !== null) {
		return `<span class="picture-branch">${escapeHtml(branchMatch[1])}</span>`;
	}
	const isNamedLabel = /^ (?:label|tag)\b/.test(textAfter) && /^[\w/-]+$/.test(codeText);
	if (isNamedLabel) {
		return `<span class="picture-branch">${escapeHtml(codeText)}</span>`;
	}
	return null;
}

/**
 * Says whether a code span is a command the student types, from its words and its place.
 * @param codeText - the text between the backticks
 * @param sentenceBefore - the sentence text written before it in this step
 * @returns true when it should become a terminal strip
 */
function isCommand(codeText: string, sentenceBefore: string): boolean {
	const firstWord = codeText.split(/\s/)[0];
	if (!commandWords.has(firstWord)) {
		return false;
	}
	return commandPositionPattern.test(sentenceBefore.trimEnd());
}

/**
 * Removes "Run", "then" and the like from the end of a sentence, along with a dangling comma.
 * @param sentence - the sentence text before a command that is moving to its strip
 * @returns the sentence without the connector
 */
function removeTrailingConnectors(sentence: string): string {
	let shortened = sentence;
	while (trailingConnectorPattern.test(shortened)) {
		shortened = shortened.replace(trailingConnectorPattern, '');
	}
	return shortened.replace(/[,\s]+$/, '');
}

/**
 * Turns the inline pieces of one step into parts in reading order.
 * @param inlineTokens - the inline tokens of the step's text
 * @returns the sentences, commands and outputs
 */
function splitIntoParts(inlineTokens: Token[]): StepPart[] {
	const parts: StepPart[] = [];
	let sentence = '';
	let dropLeadingPunctuation = false;

	/** Moves the sentence written so far into the parts, unless it says nothing. */
	function flushSentence(): void {
		const trimmed = sentence.trim();
		if (/[\p{L}\p{N}`<]/u.test(trimmed)) {
			parts.push({ kind: 'sentence', markdown: trimmed });
		}
		sentence = '';
	}

	for (const [tokenIndex, token] of inlineTokens.entries()) {
		if (token.type !== 'codespan') {
			const rawText = dropLeadingPunctuation ? token.raw.replace(/^[\s,.;:]+/, '') : token.raw;
			dropLeadingPunctuation = false;
			sentence += rawText;
			continue;
		}
		const codeText = (token as Tokens.Codespan).text;
		const textAfter = inlineTokens[tokenIndex + 1]?.raw ?? '';
		const pictureLabel = drawPictureLabel(codeText, textAfter);
		if (pictureLabel !== null) {
			sentence += pictureLabel;
		} else if (outputCuePattern.test(sentence.trimEnd())) {
			sentence = sentence.trimEnd().replace(outputCueSentencePattern, '');
			flushSentence();
			parts.push({ kind: 'output', text: codeText });
			dropLeadingPunctuation = true;
		} else if (isCommand(codeText, sentence)) {
			sentence = removeTrailingConnectors(sentence);
			flushSentence();
			parts.push({ kind: 'command', text: codeText });
			dropLeadingPunctuation = true;
		} else {
			sentence += token.raw;
		}
	}
	flushSentence();
	return parts;
}

/**
 * Draws one part of a step.
 * @param part - a sentence, a command or an output
 * @returns the part as HTML
 */
function renderPart(part: StepPart): string {
	if (part.kind === 'sentence') {
		const sentenceHtml = courseMarked.parseInline(part.markdown, { async: false });
		return `<p class="try-say">${sentenceHtml}</p>`;
	}
	const text = escapeHtml(part.text);
	if (part.kind === 'output') {
		return (
			'<div class="try-output"><span class="try-output-label">Git prints</span>' +
			`<code>${text}</code></div>`
		);
	}
	return (
		'<div class="try-command"><span class="try-prompt" aria-hidden="true">❯</span>' +
		`<code>${text}</code>` +
		`<button type="button" class="try-copy try-run" data-try-command="${text}" ` +
		`aria-label="Try in terminal: ${text}" title="Try in terminal">${tryIconSvg}</button>` +
		`<button type="button" class="try-copy" data-copy-command="${text}" ` +
		`aria-label="Copy command: ${text}">${copyIconSvg}</button></div>`
	);
}

/**
 * Draws one numbered step. Its sentences (text and paragraphs) are sorted into sentence,
 * command strip and Git's reply; anything else inside the step (a code block, a nested list)
 * is drawn as ordinary lesson text in its place, so nothing is ever dropped.
 * @param item - one item of the numbered list
 * @returns the step as HTML
 */
function renderStep(item: Tokens.ListItem): string {
	const pieces: string[] = [];
	let inlineTokens: Token[] = [];
	const flushInlineTokens = (): void => {
		if (inlineTokens.length > 0) {
			pieces.push(splitIntoParts(inlineTokens).map(renderPart).join(''));
			inlineTokens = [];
		}
	};
	for (const itemToken of item.tokens) {
		if (itemToken.type === 'text' || itemToken.type === 'paragraph') {
			const textToken = itemToken as Tokens.Text | Tokens.Paragraph;
			if (inlineTokens.length > 0) {
				// Two paragraphs in one step: keep a space between them.
				inlineTokens.push({ type: 'text', raw: ' ', text: ' ' });
			}
			inlineTokens.push(...(textToken.tokens ?? [{ type: 'text', raw: textToken.raw }]));
		} else {
			flushInlineTokens();
			pieces.push(courseMarked.parser([itemToken]));
		}
	}
	flushInlineTokens();
	return `<li class="try-step">${pieces.join('')}</li>`;
}

/**
 * Counts the steps of a "Try it" block from the parsed Markdown (its numbered lists' items),
 * so the count always matches what is drawn.
 * @param markdownText - the block's Markdown
 * @returns how many numbered steps it has
 */
export function countTryItSteps(markdownText: string): number {
	return courseMarked
		.lexer(markdownText)
		.filter((blockToken) => blockToken.type === 'list' && (blockToken as Tokens.List).ordered)
		.reduce((count, blockToken) => count + (blockToken as Tokens.List).items.length, 0);
}

/**
 * Draws the Markdown of a "Try it" block.
 * @param markdownText - the block's Markdown: usually just a numbered list of steps
 * @returns the HTML: the numbered steps, and any other text drawn as ordinary lesson text
 */
export function renderTryItSteps(markdownText: string): string {
	const blockTokens = courseMarked.lexer(markdownText);
	return blockTokens
		.map((blockToken) => {
			if (blockToken.type === 'list' && (blockToken as Tokens.List).ordered) {
				const steps = (blockToken as Tokens.List).items.map(renderStep).join('');
				return `<ol class="try-steps">${steps}</ol>`;
			}
			return courseMarked.parser([blockToken]);
		})
		.join('');
}
