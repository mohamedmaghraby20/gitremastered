<!--
  CaptionBar.svelte
  The bar under the visualizer that explains the last command in one sentence. Kept small and
  quiet (docs/DESIGN.md "Files panel"): a mono "Last" label and the sentence in the 10px label-small style.
  It is a live region, so screen readers announce each new explanation.

  Input: caption (the last command and its explanation, or null before the first one).
-->
<script lang="ts">
	import type { CommandCaption } from '$lib/visualizer/explain-command';

	let { caption }: { caption: CommandCaption | null } = $props();
</script>

<div class="flex items-baseline gap-2.5 border-t bg-surface px-3.5 py-2" aria-live="polite">
	<span class="type-label-mono-small shrink-0 text-ink-muted">Last</span>
	{#if caption === null}
		<span class="type-label-small text-ink-muted">
			Run a Git command in the terminal to see what it does.
		</span>
	{:else}
		<code class="type-label-mono rounded-small border bg-surface-sunken px-1.5 whitespace-nowrap">
			{caption.commandLine}
		</code>
		<span class="type-label-small min-w-0 text-ink-muted">{caption.explanation}</span>
	{/if}
</div>
