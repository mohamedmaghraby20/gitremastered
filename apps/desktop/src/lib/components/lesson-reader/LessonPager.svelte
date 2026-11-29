<!--
  LessonPager.svelte
  The end of the lesson text (docs/DESIGN.md "Layout"): it scrolls with the text, so a student
  only meets it after the quiz. A full-width "Next lesson" card with a chevron on the right, and
  under it a smaller, quieter row back to the previous lesson with a chevron on the left. Either
  part is left out at the ends of the path. No typed arrow characters: the chevrons are drawn.
  Inputs: previousLesson and nextLesson (each a lesson link, or null at either end of the path).
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import {
		formatLessonNumber,
		type LessonLink
	} from '@gitremastered/course-engine/content/lesson-navigation';

	let {
		previousLesson,
		nextLesson
	}: {
		previousLesson: LessonLink | null;
		nextLesson: LessonLink | null;
	} = $props();

	/**
	 * The text a lesson link shows: "05 · Status, stage, commit".
	 * @param lesson - the linked lesson
	 * @returns its number and title
	 */
	function describeLesson(lesson: LessonLink): string {
		return `${formatLessonNumber(lesson.lessonNumber)} · ${lesson.title}`;
	}
</script>

{#if nextLesson !== null || previousLesson !== null}
	<nav aria-label="Lessons" class="mt-8 flex flex-col gap-3 border-t pt-6">
		{#if nextLesson !== null}
			<a
				href={resolve('/lessons/[lessonId]', { lessonId: nextLesson.id })}
				aria-label={`Next lesson: ${formatLessonNumber(nextLesson.lessonNumber)}, ${nextLesson.title}`}
				class="pager-link group flex min-h-18 w-full items-center gap-4 rounded-medium border px-6 py-4 hover:border-border-strong"
			>
				<span class="flex min-w-0 flex-1 flex-col gap-0.5">
					<span class="type-caption text-ink-muted">Next lesson</span>
					<span class="type-body truncate font-medium text-ink">{describeLesson(nextLesson)}</span>
				</span>
				<svg
					class="pager-chevron pager-chevron-next size-4 shrink-0 text-ink-faint group-hover:text-ink"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<path d="m9 18 6-6-6-6" />
				</svg>
			</a>
		{/if}
		{#if previousLesson !== null}
			<a
				href={resolve('/lessons/[lessonId]', { lessonId: previousLesson.id })}
				aria-label={`Previous lesson: ${formatLessonNumber(previousLesson.lessonNumber)}, ${previousLesson.title}`}
				class="pager-link group flex min-h-11 w-full items-center gap-3 rounded-medium px-3"
			>
				<svg
					class="pager-chevron pager-chevron-previous size-4 shrink-0 text-ink-faint group-hover:text-ink"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<path d="m15 18-6-6 6-6" />
				</svg>
				<span class="type-caption shrink-0 text-ink-muted">Previous</span>
				<span class="type-small min-w-0 truncate text-ink-muted group-hover:text-ink">
					{describeLesson(previousLesson)}
				</span>
			</a>
		{/if}
	</nav>
{/if}

<style>
	/* Press feedback: a tiny scale down on press, like the keycap buttons. */
	.pager-link {
		transition:
			border-color var(--duration-fast) ease-out,
			transform var(--duration-fast) ease-out;
	}

	.pager-link:active {
		transform: scale(0.99);
	}

	/* The chevron nudges 2px toward where the link leads on hover. */
	.pager-chevron {
		transition:
			transform var(--duration-fast) ease-out,
			color var(--duration-fast) ease-out;
	}

	.pager-link:hover .pager-chevron-next {
		transform: translateX(2px);
	}

	.pager-link:hover .pager-chevron-previous {
		transform: translateX(-2px);
	}
</style>
