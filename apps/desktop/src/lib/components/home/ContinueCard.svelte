<!--
  ContinueCard.svelte
  The wide "continue" block: the last opened lesson (number box, module and Pro Git section,
  title, lede), its layer progress as three bars, Continue lesson as the screen's one primary
  button (the ⏎ key on it says Enter continues; the page handles that key), Open course map,
  and the practice repository as one quiet line at the bottom.

  Inputs: card (the lesson's list card), furthestLayerId (deepest layer opened),
          snapshot (the practice repository, or null).
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import type { LessonCard } from '$lib/content/course-content';
	import type { LessonLayerId } from '@gitremastered/course-engine/types/lesson';
	import type { RepoSnapshot } from '@gitremastered/course-engine/types/repo-snapshot';
	import { renderInlineMarkdown } from '@gitremastered/course-engine/content/render-markdown';
	import { buttonVariants } from '$lib/components/ui/button';
	import LayerBars from './LayerBars.svelte';
	import PracticeLine from './PracticeLine.svelte';

	let {
		card,
		furthestLayerId,
		snapshot
	}: {
		card: LessonCard;
		furthestLayerId: LessonLayerId | undefined;
		snapshot: RepoSnapshot | null;
	} = $props();
</script>

<section
	aria-label="Continue learning"
	class="flex min-w-0 flex-col gap-4 rounded-medium border bg-surface px-8 py-7"
>
	<div class="type-caption flex flex-wrap items-center gap-2 text-ink-muted">
		{#if card.numberLabel !== null}
			<span class="type-label-mono rounded-small border border-border-strong px-1.5 text-ink">
				{card.numberLabel}
			</span>
		{/if}
		{card.moduleTitle} · {card.sourceLabel}
	</div>
	<h2 class="type-h2 m-0">{card.title}</h2>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- the lede comes from our own content files -->
	<p class="type-lede m-0 max-w-[52ch]">{@html renderInlineMarkdown(card.lede)}</p>
	<LayerBars {furthestLayerId} />
	<div class="flex flex-wrap gap-3">
		<a
			href={resolve('/lessons/[lessonId]', { lessonId: card.id })}
			class={buttonVariants({ variant: 'primary' })}
		>
			Continue lesson
			<kbd class="type-label-mono rounded-small border border-current px-1 opacity-75">⏎</kbd>
		</a>
		<a href={resolve('/course-map')} class={buttonVariants({ variant: 'secondary' })}>
			Open course map
		</a>
	</div>
	<PracticeLine {snapshot} />
</section>
