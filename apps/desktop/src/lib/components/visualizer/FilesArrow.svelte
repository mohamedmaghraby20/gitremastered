<!--
  FilesArrow.svelte
  The drawn arrow between two Files cards, with the short command word above it ("add",
  "commit"). The full command is its tooltip. Right after that command ran, the word gets the
  highlighter and the arrow's stem runs once, so the student sees what just moved the files.

  Inputs: label (the short word), command (the full command, e.g. "git add"),
          hasJustRun (true right after the command ran).
-->
<script lang="ts">
	let { label, command, hasJustRun }: { label: string; command: string; hasJustRun: boolean } =
		$props();
</script>

<div
	class={[
		'files-arrow type-label-mono-small grid content-center justify-items-center gap-0.5 whitespace-nowrap',
		hasJustRun ? 'text-ink' : 'text-ink-faint'
	]}
	title={command}
	data-just-run={hasJustRun}
>
	<span class={['rounded-small px-0.5', hasJustRun && 'bg-highlight text-on-highlight']}>
		{label}
	</span>
	<svg class="arrow-drawing h-2 w-9 overflow-visible" viewBox="0 0 36 8" aria-hidden="true">
		<path class={['arrow-stem', hasJustRun && 'is-running']} d="M1 4h32" />
		<path d="M29.5 1 33 4 29.5 7" />
	</svg>
</div>

<style>
	.arrow-drawing path {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* The stem runs forward twice after its command, then rests. Instant with reduce motion. */
	.arrow-stem.is-running {
		stroke-dasharray: 4 3;
		animation: arrow-run calc(var(--duration-visual) * 2) linear 2;
	}

	@keyframes arrow-run {
		to {
			stroke-dashoffset: -14;
		}
	}
</style>
