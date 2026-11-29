<!--
  LessonPager.svelte
  The foot of the lesson column (docs/DESIGN.md "Layout"): the next lesson as a card on the
  left ("Next lesson" over its number and title), and a quiet link to the previous lesson on
  the right.
  Inputs: previousLesson and nextLesson (each a lesson link, or null at either end of the path),
          isReadingMode (optional: true when the column is centered for reading).
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import {
		formatLessonNumber,
		type LessonLink
	} from '@gitremastered/course-engine/content/lesson-navigation';

	let {
		previousLesson,
		nextLesson,
		isReadingMode = false
	}: {
		previousLesson: LessonLink | null;
		nextLesson: LessonLink | null;
		isReadingMode?: boolean;
	} = $props();
</script>

<nav
	aria-label="Lessons"
	class={[
		'flex items-center gap-3 border-t bg-surface py-3',
		isReadingMode ? 'reading-pager' : 'px-9'
	]}
>
	{#if nextLesson !== null}
		<a
			href={resolve('/lessons/[lessonId]', { lessonId: nextLesson.id })}
			class="flex min-w-0 flex-1 flex-col gap-0.5 rounded-medium border px-3.5 py-2.5 hover:border-border-strong"
		>
			<span class="type-caption text-ink-faint">Next lesson</span>
			<span class="type-small truncate text-ink">
				{formatLessonNumber(nextLesson.lessonNumber)} · {nextLesson.title} →
			</span>
		</a>
	{/if}
	{#if previousLesson !== null}
		<a
			href={resolve('/lessons/[lessonId]', { lessonId: previousLesson.id })}
			class="type-small ml-auto max-w-[40%] truncate text-ink-muted hover:text-ink"
		>
			← {formatLessonNumber(previousLesson.lessonNumber)}
			{previousLesson.title}
		</a>
	{/if}
</nav>

<style>
	/* Reading mode: the same centered reading-column-width column as the lesson text above. */
	.reading-pager {
		padding-inline: max(
			var(--space-8) + var(--space-1),
			calc((100% - var(--reading-column-width)) / 2)
		);
	}
</style>
