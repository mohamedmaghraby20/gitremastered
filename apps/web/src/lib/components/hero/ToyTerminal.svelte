<!--
  ToyTerminal.svelte
  The hero's terminal window: output lines, the prompt you can type into, the suggested next
  command and a pause / replay button. While the script plays, the log stays quiet for screen readers. It only shows and reports; HeroScene owns the repository and the script.
  Props: lines, input (bindable), branch, isPlaying, suggestion, and the onRun, onTakeOver, onReplay callbacks.
-->
<script lang="ts">
	import type { TerminalLine } from '$lib/playground/toy-repository';

	let {
		lines,
		input = $bindable(),
		branch,
		isPlaying,
		suggestion,
		onRun,
		onTakeOver,
		onReplay
	}: {
		lines: TerminalLine[];
		input: string;
		branch: string;
		isPlaying: boolean;
		suggestion: string;
		onRun: (command: string) => void;
		onTakeOver: () => void;
		onReplay: () => void;
	} = $props();

	let inputElement: HTMLInputElement;

	/**
	 * Moves the cursor into the prompt when the visitor clicks anywhere on the terminal,
	 * so "click it to take over" works. Buttons and the prompt handle their own clicks.
	 * @param event - the click on the terminal
	 */
	function focusPromptOnClick(event: MouseEvent): void {
		const clickedElement = event.target as Element;
		if (!clickedElement.closest('button, input')) {
			inputElement.focus();
		}
	}

	/** Runs what was typed when the visitor presses Enter. */
	function runOnEnter(event: KeyboardEvent): void {
		if (event.key === 'Enter') {
			onRun(input);
		}
	}
</script>

<!--
  Clicking the terminal is a mouse shortcut to the prompt; keyboard users reach the prompt with Tab.
  Takeover listens on the prompt only: listening for focus on the whole terminal made "pause" restart the lesson.
-->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="terminal" onclick={focusPromptOnClick}>
	<div class="title-bar">
		<span class="dot"></span><span class="dot"></span><span class="dot"></span>
		<span class="where">practice repo · on <span class="branch">{branch}</span></span>
		<span class="mode" class:playing={isPlaying}>
			{isPlaying ? 'playing a lesson' : 'your turn'}
		</span>
	</div>
	<div
		class="output"
		role="log"
		aria-live={isPlaying ? 'off' : 'polite'}
		aria-label="Terminal output"
	>
		{#each lines as line, index (index)}
			<div class={['line', line.kind]}>{line.text}</div>
		{/each}
	</div>
	<label class="prompt">
		<span class="prompt-sign" aria-hidden="true">❯</span>
		<span class="visually-hidden">Type a Git command</span>
		<input
			type="text"
			bind:this={inputElement}
			bind:value={input}
			onfocus={onTakeOver}
			onkeydown={runOnEnter}
			placeholder={isPlaying ? '' : suggestion}
			autocomplete="off"
			spellcheck="false"
		/>
	</label>
	<div class="controls">
		<button type="button" class="chip suggestion" onclick={() => onRun(suggestion)}>
			{suggestion}
		</button>
		<button type="button" class="chip replay" onclick={isPlaying ? onTakeOver : onReplay}>
			{isPlaying ? 'pause' : 'replay'}
		</button>
	</div>
</div>

<style>
	.terminal {
		border-radius: var(--radius-card);
		overflow: hidden;
		border: 1px solid color-mix(in srgb, var(--terminal-ink) 8%, transparent);
		background: color-mix(in srgb, var(--terminal-ink) 3%, var(--terminal-bg));
		text-align: left;
	}

	.title-bar {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-3) var(--space-4);
		border-bottom: 1px solid color-mix(in srgb, var(--terminal-ink) 6%, transparent);
		font-family: var(--type-label-mono-family);
		font-size: var(--type-label-mono-size);
		color: var(--terminal-muted);
	}

	.dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--terminal-snippet);
	}

	.where {
		margin-left: var(--space-2);
	}

	.branch {
		color: var(--terminal-ink);
	}

	.mode {
		margin-left: auto;
	}

	.mode.playing {
		color: var(--terminal-prompt);
	}

	.output {
		height: 236px;
		padding: var(--space-4) var(--space-4) var(--space-1);
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		overflow: hidden;
		font-family: var(--type-terminal-family);
		font-size: var(--type-terminal-size);
		line-height: var(--type-body-line-height);
	}

	.line {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		color: var(--terminal-ink);
	}

	.line.note {
		color: var(--terminal-muted);
	}

	.line.staged,
	.line.success {
		color: var(--terminal-green);
	}

	.line.modified {
		color: var(--terminal-red);
	}

	.line.hash {
		color: var(--terminal-hash);
	}

	.prompt {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-1) var(--space-4) var(--space-3);
		font-family: var(--type-terminal-family);
		font-size: var(--type-terminal-size);
		color: var(--terminal-ink);
	}

	.prompt-sign {
		color: var(--terminal-prompt);
		text-shadow: 0 0 8px var(--terminal-glow);
	}

	input {
		flex-grow: 1;
		min-width: 0;
		padding: 0;
		border: 0;
		background: none;
		color: var(--terminal-ink);
		font: inherit;
		caret-color: var(--terminal-prompt);
	}

	input:focus {
		outline: none;
	}

	.prompt:focus-within {
		box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--terminal-prompt) 40%, transparent);
	}

	input::placeholder {
		color: var(--terminal-muted);
	}

	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		padding: var(--space-3) var(--space-4) var(--space-4);
		border-top: 1px solid var(--terminal-snippet);
	}

	.chip {
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius-large);
		background: none;
		font-family: var(--type-label-mono-family);
		font-size: var(--type-label-mono-size);
		cursor: pointer;
		transition: background-color var(--duration-base) ease-out;
	}

	.chip:active {
		transform: scale(0.98);
	}

	.suggestion {
		border: 1px solid var(--terminal-prompt);
		color: var(--terminal-prompt);
	}

	.suggestion:hover {
		background: color-mix(in srgb, var(--terminal-prompt) 10%, transparent);
	}

	.replay {
		margin-left: auto;
		border: 1px solid var(--terminal-snippet);
		color: var(--terminal-muted);
	}

	.replay:hover {
		background: color-mix(in srgb, var(--terminal-ink) 6%, transparent);
	}

	/* Small phones: the title bar keeps one line; the window dots go and the labels stay whole. */
	@media (max-width: 480px) {
		.dot {
			display: none;
		}

		.title-bar {
			flex-wrap: wrap;
			row-gap: var(--space-1);
		}

		.where {
			margin-left: 0;
		}

		.where,
		.mode {
			white-space: nowrap;
		}

		.output {
			height: 200px;
			font-size: var(--type-label-mono-size);
			line-height: var(--type-small-line-height);
		}
	}
</style>
