<!--
  StationMark.svelte
  A lesson's progress mark, drawn as a commit station (docs/DESIGN.md, "Progress marks"):
  an inked dot = done, a highlight dot with an ink ring = the lesson open now, a hollow dot =
  not started. The dot is decoration; the words for screen readers say the same thing, so status
  is never shown by color alone.

  Input: status ("done", "current" or "todo").
-->
<script lang="ts">
	let { status }: { status: 'done' | 'current' | 'todo' } = $props();

	/** The words a screen reader says for each status. */
	const statusWords = { done: 'done', current: 'current lesson', todo: 'not started' };
</script>

<span
	aria-hidden="true"
	data-testid="station-mark"
	data-status={status}
	class={[
		'inline-block size-3 shrink-0 rounded-full border-2',
		status === 'done' && 'border-ink bg-ink',
		status === 'current' && 'border-ink bg-highlight',
		status === 'todo' && 'border-border-strong bg-transparent'
	]}
></span>
<span class="sr-only">{statusWords[status]}</span>
