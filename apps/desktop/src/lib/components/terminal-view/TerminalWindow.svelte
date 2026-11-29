<!--
  TerminalWindow.svelte
  The retro terminal window from docs/DESIGN.md: a dark frame with a title bar (three window dots,
  the practice folder's name, a "bash" badge) around a warm screen with faint scanlines.
  It is the only element besides menus that casts a shadow.

  Inputs: folderLabel (shown in the title bar, e.g. "~/practice/three-areas/project"),
          children (what goes on the screen, normally TerminalView),
          isEmbedded (optional: true inside a folding panel, which already draws the frame and
          the title, so the window shows only its screen).
  The window itself can take focus, so F6 in the terminal can move focus here.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		folderLabel,
		children,
		windowElement = $bindable(),
		isEmbedded = false
	}: {
		folderLabel: string;
		children: Snippet;
		windowElement?: HTMLElement;
		isEmbedded?: boolean;
	} = $props();
</script>

<section
	bind:this={windowElement}
	aria-label="Terminal"
	tabindex="-1"
	class={[
		'terminal-window flex min-h-0 flex-1 flex-col overflow-hidden bg-terminal-chrome',
		!isEmbedded && 'rounded-large shadow-window'
	]}
>
	<div
		class="type-label-mono flex items-center gap-3 px-3.5 py-2 text-terminal-muted"
		hidden={isEmbedded}
	>
		<span class="flex gap-1.5" aria-hidden="true">
			{#each [1, 2, 3] as dotNumber (dotNumber)}
				<span class="size-2.5 rounded-full border border-terminal-muted"></span>
			{/each}
		</span>
		<span class="flex-1 truncate text-center">{folderLabel}</span>
		<span class="rounded-small border border-terminal-muted px-1.5">bash</span>
	</div>
	<div class="terminal-screen min-h-0 flex-1 bg-terminal-bg px-4 py-3">
		{@render children()}
	</div>
</section>

<style>
	/* F6 moves focus here: a prompt-yellow ring drawn inside, so overflow cannot clip it and it
	   shows on the dark frame. */
	.terminal-window:focus-visible {
		outline: 2px solid var(--terminal-prompt);
		outline-offset: -2px;
	}

	/* Faint horizontal scanlines over the screen, like an old monitor. */
	.terminal-screen {
		background-image: repeating-linear-gradient(
			to bottom,
			color-mix(in srgb, var(--terminal-ink) 2.5%, transparent) 0,
			color-mix(in srgb, var(--terminal-ink) 2.5%, transparent) 1px,
			transparent 1px,
			transparent 3px
		);
	}
</style>
