<!--
  LayerBars.svelte
  The continue block's layer progress as three short bars with their names: inked = read,
  highlighter = next, plain = not yet. Screen readers get the words ("read", "next").
  A "Challenges · Quiz" note follows the bars.

  Input: furthestLayerId (the deepest layer opened, or undefined).
-->
<script lang="ts">
	import type { LessonLayerId } from '@gitremastered/course-engine/types/lesson';
	import { findLayerMarks, type LayerState } from '$lib/home/layer-marks';

	let { furthestLayerId }: { furthestLayerId: LessonLayerId | undefined } = $props();

	const layerMarks = $derived(findLayerMarks(furthestLayerId));

	/** The bar's look for each state. */
	const barClasses: Record<LayerState, string> = {
		read: 'bg-ink',
		next: 'border border-ink bg-highlight',
		later: 'bg-border'
	};
</script>

<ul aria-label="Lesson progress" class="m-0 flex list-none flex-wrap items-end gap-4 p-0">
	{#each layerMarks as layerMark (layerMark.number)}
		<li class="flex w-28 flex-col gap-1.5">
			<span class="block h-1.5 rounded-small {barClasses[layerMark.state]}"></span>
			<span class="type-small {layerMark.state === 'later' ? 'text-ink-muted' : 'text-ink'}">
				{layerMark.label}
				{#if layerMark.state === 'read'}
					<span class="sr-only">, read</span>
				{:else if layerMark.state === 'next'}
					<span class="sr-only">, next</span>
				{/if}
			</span>
		</li>
	{/each}
	<li class="type-small pb-0 text-ink-muted">Challenges · Quiz</li>
</ul>
