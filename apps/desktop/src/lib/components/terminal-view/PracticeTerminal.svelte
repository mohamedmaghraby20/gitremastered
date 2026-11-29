<!--
  PracticeTerminal.svelte
  The terminal window for a lesson: the retro frame with the live terminal inside, once the
  practice folder is ready. Before that (or outside the desktop app) it shows a short status line.

  Inputs: practiceId (names the folder in the title bar), practiceFolderPath (null until ready),
          statusMessage (shown while there is no folder, e.g. "Setting up the practice folder…"),
          onCommand (called with each command line the student enters),
          isEmbedded (optional: true inside the lesson screen's Terminal panel, whose header
          replaces the window's own title bar).
-->
<script lang="ts">
	import { progress, saveTerminalFontSize } from '$lib/stores/progress';
	import TerminalView from './TerminalView.svelte';
	import TerminalWindow from './TerminalWindow.svelte';

	let {
		practiceId,
		practiceFolderPath,
		statusMessage,
		onCommand,
		isEmbedded = false
	}: {
		practiceId: string;
		practiceFolderPath: string | null;
		statusMessage: string;
		onCommand: (commandLine: string) => void;
		isEmbedded?: boolean;
	} = $props();

	let windowElement: HTMLElement | undefined = $state();

	/**
	 * Remembers the text size the student chose with Ctrl + / -.
	 * @param fontSize - the size in pixels, or null for the design's size
	 */
	function rememberFontSize(fontSize: number | null): void {
		void saveTerminalFontSize(fontSize);
	}
</script>

<TerminalWindow folderLabel={`~/practice/${practiceId}/project`} {isEmbedded} bind:windowElement>
	{#if practiceFolderPath === null}
		<p class="type-terminal m-0 text-terminal-muted">{statusMessage}</p>
	{:else}
		{#key practiceFolderPath}
			<TerminalView
				{practiceFolderPath}
				{onCommand}
				savedFontSize={$progress.terminalFontSize}
				onFontSizeChange={rememberFontSize}
				onLeave={() => windowElement?.focus()}
			/>
		{/key}
	{/if}
</TerminalWindow>
