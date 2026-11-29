<!--
  TryItSteps.svelte
  A "Try it" block: short numbered steps the student does in the terminal right now. No outer
  box: each step is one sentence, a dark command strip with a copy button, and Git's reply in
  plain mono (docs/DESIGN.md, "Try it" steps). The sorting of commands, replies and picture
  labels happens in render-try-it-steps.ts.
  Input: markdown, the steps (a numbered list).
-->
<script lang="ts">
	import {
		countTryItSteps,
		renderTryItSteps
	} from '@gitremastered/course-engine/content/render-try-it-steps';
	import LessonMarkdown from './LessonMarkdown.svelte';

	let { markdown }: { markdown: string } = $props();

	/** How many steps the block has, shown beside the heading ("3 steps"). */
	const stepCount = $derived(countTryItSteps(markdown));
</script>

<section aria-label="Try it" class="flex flex-col gap-2">
	<div class="flex items-baseline gap-2.5">
		<span class="type-h3">Try it</span>
		{#if stepCount > 0}
			<span class="type-label-mono text-ink-faint">
				{stepCount === 1 ? '1 step' : `${stepCount} steps`}
			</span>
		{/if}
	</div>
	<LessonMarkdown {markdown} render={renderTryItSteps} />
</section>
