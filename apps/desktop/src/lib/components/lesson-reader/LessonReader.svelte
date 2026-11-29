<!--
  LessonReader.svelte
  The lesson column: header, layer tabs, the chosen layer's text, the recap card, anything the
  page adds after the text (challenge, quiz), and the Previous / Next links.

  Inputs:  lesson (the loaded lesson), place (its number and neighbours in the path, or null),
           afterText (optional: content shown under the recap on the "Must know" tab only,
           like the challenge and the quiz), onLayerChange (optional: called with the layer the
           student switches to, so it can be saved), widthShare (optional: the column's share
           of the screen in percent, set by dragging the resize handle; null = the default),
           isReadingMode (optional: true when only the lesson is shown, centered and wide),
           onReadingModeToggle (optional: the header's Reading mode button; no button without it).
  Going back to a lesson uses the top bar's Back button (app-wide history); this column
  registers its scroll area and its layer, so Back reopens the same layer at the same spot.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { registerLayerKeeper, registerScrollArea } from '$lib/stores/navigation-history';
	import type { Lesson, LessonLayerId } from '@gitremastered/course-engine/types/lesson';
	import {
		formatLessonNumber,
		type LessonPlace
	} from '@gitremastered/course-engine/content/lesson-navigation';
	import { renderInlineMarkdown } from '@gitremastered/course-engine/content/render-markdown';
	import LayerTabs from './LayerTabs.svelte';
	import LessonHeader from './LessonHeader.svelte';
	import LessonBlocks from './LessonBlocks.svelte';
	import LessonPager from './LessonPager.svelte';
	import RecapCard from './RecapCard.svelte';

	let {
		lesson,
		place,
		afterText,
		onLayerChange = () => {},
		widthShare = null,
		isReadingMode = false,
		onReadingModeToggle
	}: {
		lesson: Lesson;
		place: LessonPlace | null;
		afterText?: Snippet;
		onLayerChange?: (layerId: LessonLayerId) => void;
		widthShare?: number | null;
		isReadingMode?: boolean;
		onReadingModeToggle?: () => void;
	} = $props();

	/** The three reading layers; the recap is always shown, so it is not a tab. */
	const layers: readonly { id: LessonLayerId; label: string }[] = [
		{ id: 'mustKnow', label: 'Must know' },
		{ id: 'underTheHood', label: 'Under the hood' },
		{ id: 'advanced', label: 'Advanced' }
	];
	const panelIdPrefix = 'lesson-layer';

	let activeLayerId: LessonLayerId = $state('mustKnow');

	/**
	 * Shows another layer.
	 * @param layerId - the layer the student picked
	 */
	function showLayer(layerId: LessonLayerId): void {
		activeLayerId = layerId;
		onLayerChange(layerId);
	}

	let scrollArea: HTMLDivElement | undefined = $state();

	/**
	 * Switches to a layer remembered by Back / Forward, if it is one of this lesson's layers.
	 * @param layerId - the remembered layer
	 */
	function restoreLayer(layerId: string): void {
		const knownLayer = layers.find((layer) => layer.id === layerId);
		if (knownLayer !== undefined) {
			showLayer(knownLayer.id);
		}
	}

	// The top bar's Back and Forward remember and restore this column's layer.
	$effect(() => registerLayerKeeper({ read: () => activeLayerId, restore: restoreLayer }));

	// The top bar's Back and Forward remember and restore this column's scroll position.
	$effect(() => {
		if (scrollArea === undefined) {
			return;
		}
		return registerScrollArea(scrollArea);
	});

	const lessonNumber = $derived(place === null ? null : formatLessonNumber(place.lessonNumber));
	const moduleTitle = $derived(place?.moduleTitle ?? lesson.module);
</script>

<!-- Default: a flexible column up to 640px. After a drag: exactly the dragged share.
     Reading mode: the whole width, with the text kept to a readable column in the middle. -->
<article
	style:--lesson-share={widthShare === null ? undefined : `${widthShare}%`}
	class={[
		'flex h-full min-w-80 flex-col bg-surface',
		isReadingMode
			? 'flex-1'
			: widthShare === null
				? 'max-w-160 flex-[1_1_35rem] border-r narrow:flex-[1_1_25rem]'
				: 'flex-[0_0_var(--lesson-share)] border-r'
	]}
>
	<!-- relative: screen-reader-only text (absolutely positioned) stays inside this scroll area
	     instead of stretching the whole page. -->
	<div
		bind:this={scrollArea}
		class={[
			'relative flex min-h-0 flex-1 flex-col gap-4.5 overflow-y-auto pt-7 pb-8',
			isReadingMode ? 'reading-column' : 'px-9'
		]}
	>
		<LessonHeader
			title={lesson.title}
			{lessonNumber}
			{moduleTitle}
			bookSection={lesson.bookSection}
			bookUrl={lesson.bookUrl}
			{isReadingMode}
			{onReadingModeToggle}
		/>

		<LayerTabs {layers} {activeLayerId} {panelIdPrefix} onchange={showLayer} />

		<div
			role="tabpanel"
			id={`${panelIdPrefix}-${activeLayerId}`}
			aria-labelledby={`${panelIdPrefix}-tab-${activeLayerId}`}
			class="flex flex-col gap-4"
		>
			{#if activeLayerId === 'mustKnow'}
				<p class="lesson-lede type-lede m-0 max-w-[64ch]">
					<!-- eslint-disable-next-line svelte/no-at-html-tags -- only our own bundled lesson files reach here -->
					{@html renderInlineMarkdown(lesson.lede)}
				</p>
			{/if}
			<LessonBlocks markdown={lesson.sections[activeLayerId]} />
		</div>

		<RecapCard markdown={lesson.sections.recap} />

		<!-- The challenge and quiz practise "Must know". On the other tabs they are hidden, not
		     removed, so revealed hints and checked answers survive a tab switch. -->
		<div class="flex flex-col gap-12 pt-6" hidden={activeLayerId !== 'mustKnow'}>
			{@render afterText?.()}
		</div>

		<!-- The pager scrolls with the text: it is only reached at the very end of the lesson. -->
		<LessonPager
			previousLesson={place?.previousLesson ?? null}
			nextLesson={place?.nextLesson ?? null}
		/>
	</div>
</article>

<style>
	/* Reading mode: side padding that keeps the text in a reading-column-width column in the middle of the
	   window, and never less than the normal 36px. */
	.reading-column {
		padding-inline: max(
			var(--space-8) + var(--space-1),
			calc((100% - var(--reading-column-width)) / 2)
		);
	}
</style>
