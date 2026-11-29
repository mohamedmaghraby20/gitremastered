<!--
  ReadingControls.svelte
  The tools in the lesson header while Reading mode is on (docs/DESIGN.md "Reading mode"):
  "about N min left", smaller / larger text (the same setting as Settings → Lesson text size),
  and a normal / wide text column (remembered per student). All are plain buttons, so the
  keyboard reaches them with Tab and presses them with Enter or Space.

  Input: minutesLeft (the estimated reading minutes left).
-->
<script lang="ts">
	import { progress, saveLessonTextSize, saveReadingWidth } from '$lib/stores/progress';
	import {
		applyLessonTextSize,
		defaultLessonTextSize,
		lessonTextSizeRange
	} from '$lib/settings/display-settings';

	let { minutesLeft }: { minutesLeft: number } = $props();

	const textSize = $derived($progress.lessonTextSize ?? defaultLessonTextSize);
	const isWide = $derived($progress.readingWidth === 'wide');

	/**
	 * Makes the lesson text one step smaller or larger, within the Settings range.
	 * @param step - -1 for smaller, 1 for larger
	 */
	function changeTextSize(step: number): void {
		const newSize = Math.min(
			lessonTextSizeRange.largest,
			Math.max(lessonTextSizeRange.smallest, textSize + step)
		);
		const savedSize = newSize === defaultLessonTextSize ? null : newSize;
		applyLessonTextSize(savedSize);
		void saveLessonTextSize(savedSize);
	}

	/** Switches the text column between its normal and wide width. */
	function toggleWidth(): void {
		void saveReadingWidth(isWide ? 'normal' : 'wide');
	}
</script>

<div class="type-small flex flex-wrap items-center gap-2 text-ink-muted">
	<span class="type-label-mono-small" aria-live="polite">
		{minutesLeft === 0 ? 'Done reading' : `About ${minutesLeft} min left`}
	</span>
	<div class="flex overflow-hidden rounded-medium border" role="group" aria-label="Text size">
		<button
			type="button"
			onclick={() => changeTextSize(-1)}
			disabled={textSize <= lessonTextSizeRange.smallest}
			aria-label="Smaller text"
			title="Smaller text"
			class="h-7 cursor-pointer px-2 hover:bg-surface-sunken hover:text-ink disabled:cursor-default disabled:opacity-40"
		>
			A−
		</button>
		<button
			type="button"
			onclick={() => changeTextSize(1)}
			disabled={textSize >= lessonTextSizeRange.largest}
			aria-label="Larger text"
			title="Larger text"
			class="h-7 cursor-pointer border-l px-2 hover:bg-surface-sunken hover:text-ink disabled:cursor-default disabled:opacity-40"
		>
			A+
		</button>
	</div>
	<button
		type="button"
		onclick={toggleWidth}
		aria-pressed={isWide}
		title={isWide ? 'Use the normal text width' : 'Use a wider text column'}
		class="h-7 cursor-pointer rounded-medium border px-2.5 hover:bg-surface-sunken hover:text-ink aria-pressed:border-border-strong aria-pressed:text-ink"
	>
		Wide text
	</button>
</div>
