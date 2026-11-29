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
  It also remembers the reading spot per lesson: opening the lesson again (not with Back or
  Forward, not through a link to a section) returns to that layer and scroll position.
  In Reading mode it adds a thin progress line under the top bar, the section outline in the
  left margin (when there is room) and the reading controls in the header.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import {
		registerLayerKeeper,
		registerNewVisitStart,
		registerScrollArea
	} from '$lib/stores/navigation-history';
	import { get } from 'svelte/store';
	import { progress, saveReadingSpot } from '$lib/stores/progress';
	import { findMinutesLeft, findReadProgress } from '$lib/reading/reading-mode';
	import { findReadingMinutes } from '@gitremastered/course-engine/content/lesson-facts';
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
	import ReadingControls from './ReadingControls.svelte';
	import ReadingOutline from './ReadingOutline.svelte';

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

	// A new visit (not Back / Forward, not a link to a section) starts at the saved reading spot.
	$effect(() =>
		registerNewVisitStart(() => {
			const spot = get(progress).readingSpots[lesson.id];
			if (spot === undefined || window.location.hash !== '') {
				return null;
			}
			restoreLayer(spot.layerId);
			return spot.scrollTop;
		})
	);

	/** How far down the column the student has read, from 0 to 1. */
	let readProgress = $state(0);
	const minutesLeft = $derived(findMinutesLeft(findReadingMinutes(lesson), readProgress));
	let spotTimer: ReturnType<typeof setTimeout> | undefined;

	/**
	 * Follows the column's scrolling: updates the reading progress at once and saves the reading
	 * spot half a second after the scrolling stops (not on every frame).
	 */
	function followScroll(): void {
		if (scrollArea === undefined) {
			return;
		}
		const area = scrollArea;
		readProgress = findReadProgress(area.scrollTop, area.scrollHeight, area.clientHeight);
		clearTimeout(spotTimer);
		spotTimer = setTimeout(() => {
			void saveReadingSpot(lesson.id, { layerId: activeLayerId, scrollTop: area.scrollTop });
		}, 500);
	}

	$effect(() => () => clearTimeout(spotTimer));

	const isWideText = $derived($progress.readingWidth === 'wide');

	const lessonNumber = $derived(place === null ? null : formatLessonNumber(place.lessonNumber));
	const moduleTitle = $derived(place?.moduleTitle ?? lesson.module);
</script>

<!-- Default: a flexible column up to 640px. After a drag: exactly the dragged share.
     Reading mode: the whole width, with the text kept to a readable column in the middle. -->
<article
	style:--lesson-share={widthShare === null ? undefined : `${widthShare}%`}
	class={[
		'@container relative flex h-full min-w-80 flex-col bg-surface',
		isReadingMode
			? 'flex-1'
			: widthShare === null
				? 'max-w-160 flex-[1_1_35rem] border-r narrow:flex-[1_1_25rem]'
				: 'flex-[0_0_var(--lesson-share)] border-r'
	]}
>
	{#if isReadingMode}
		<!-- How far the student has read: a 2px line under the top bar, scaled (not resized) for speed. -->
		<div aria-hidden="true" class="absolute inset-x-0 top-0 z-10 h-0.5">
			<div
				class="reading-progress h-full bg-primary"
				style:transform={`scaleX(${readProgress})`}
			></div>
		</div>
		<div
			class={[
				'absolute top-28 left-6 z-10 hidden',
				isWideText ? 'outline-room-wide' : 'outline-room'
			]}
		>
			<ReadingOutline
				markdown={lesson.sections[activeLayerId]}
				{scrollArea}
				panelId={`${panelIdPrefix}-${activeLayerId}`}
			/>
		</div>
	{/if}
	<!-- relative: screen-reader-only text (absolutely positioned) stays inside this scroll area
	     instead of stretching the whole page. -->
	<div
		bind:this={scrollArea}
		onscroll={followScroll}
		style:--reading-width={isWideText
			? 'var(--reading-column-width-wide)'
			: 'var(--reading-column-width)'}
		class={[
			'relative flex min-h-0 flex-1 flex-col gap-4.5 overflow-y-auto pt-7 pb-8',
			isReadingMode ? 'reading-column' : 'px-9',
			isReadingMode && isWideText && 'reading-wide'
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
		>
			{#snippet readingTools()}
				<ReadingControls {minutesLeft} />
			{/snippet}
		</LessonHeader>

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

		<!-- The recap sums up "Must know", so it only shows on that tab. -->
		{#if activeLayerId === 'mustKnow'}
			<RecapCard markdown={lesson.sections.recap} />
		{/if}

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
	/* Reading mode: side padding that keeps the text in a column of the chosen reading width
	   (normal or wide) in the middle of the window, and never less than the normal 36px. */
	.reading-column {
		padding-inline: max(var(--space-8) + var(--space-1), calc((100% - var(--reading-width)) / 2));
	}

	/* The wide column lets the text use it: the 64-character cap only applies at the normal width. */
	.reading-wide :global(.lesson-prose),
	.reading-wide :global(.lesson-lede) {
		max-width: none;
	}

	/* The progress line grows from the left; transform keeps it off the layout path. */
	.reading-progress {
		transform-origin: left;
	}

	/*
	 * The outline only shows when the left margin can hold it: the column's width plus about
	 * 240px of margin on each side. Its width is the margin minus some breathing room.
	 */
	@container (min-width: 1160px) {
		.outline-room {
			display: block;
			width: calc((100cqw - var(--reading-column-width)) / 2 - var(--space-12));
		}
	}

	@container (min-width: 1320px) {
		.outline-room-wide {
			display: block;
			width: calc((100cqw - var(--reading-column-width-wide)) / 2 - var(--space-12));
		}
	}
</style>
