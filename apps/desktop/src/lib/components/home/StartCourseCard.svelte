<!--
  StartCourseCard.svelte
  What a first-time student sees in the continue block's place: what the course is, the first
  lesson (number box, module and Pro Git section, title, reading time, layer bars with nothing
  read yet) and a button that opens it. Same look as ContinueCard.

  Input: card (the first lesson's list card, or null if the course has no lessons yet).
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import type { LessonCard } from '$lib/content/course-content';
	import { buttonVariants } from '$lib/components/ui/button';
	import LayerBars from './LayerBars.svelte';

	let { card }: { card: LessonCard | null } = $props();
</script>

<section
	aria-label="Start the course"
	class="flex min-w-0 flex-col gap-4 rounded-medium border bg-surface px-8 py-7"
>
	<p class="type-lede m-0 max-w-[60ch]">
		Learn Git the way professionals use it: read a short lesson, then practise in a real terminal
		while a live picture shows what Git did. Every lesson is built on the Pro Git book.
	</p>
	{#if card !== null}
		<div class="type-caption flex flex-wrap items-center gap-2 text-ink-muted">
			{#if card.numberLabel !== null}
				<span class="type-label-mono rounded-small border border-border-strong px-1.5 text-ink">
					{card.numberLabel}
				</span>
			{/if}
			{card.moduleTitle} · {card.sourceLabel}
		</div>
		<h2 class="type-h2 m-0">{card.title}</h2>
		<p class="type-body m-0 text-ink-muted">
			The first lesson, about {card.readingMinutes} minutes.
		</p>
		<LayerBars furthestLayerId={undefined} />
		<div class="flex flex-wrap gap-3">
			<a
				href={resolve('/lessons/[lessonId]', { lessonId: card.id })}
				class={buttonVariants({ variant: 'primary' })}
			>
				Start the first lesson
				<kbd class="type-label-mono rounded-small border border-current px-1 opacity-75">⏎</kbd>
			</a>
			<a href={resolve('/course-map')} class={buttonVariants({ variant: 'secondary' })}>
				Open course map
			</a>
		</div>
	{/if}
</section>
