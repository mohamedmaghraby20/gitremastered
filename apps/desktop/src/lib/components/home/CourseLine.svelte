<!--
  CourseLine.svelte
  The Home screen's course line: the whole selected path as one SVG track, one station per
  lesson, in rows that break only between modules and zigzag with rounded turns. The done part
  of the track is inked, the rest is border-strong. HEAD sits above the current lesson as plain
  text with a soft marker stroke under it. The geometry comes from home/course-line-layout.ts,
  laid out for the box's measured width at real size (never scaled): text keeps its token size
  and each station's hit area stays 24px; a narrow box gets more rows, never a scrollbar.

  Each station shows its number, title and module in a tooltip on hover and on keyboard focus;
  the pointer can move onto the tooltip, and Esc hides it. The line is ONE tab stop (roving
  tabindex): the arrow keys, Home and End move between stations, Enter opens the lesson.

  Inputs: modules (the path's modules and lessons), finishedLessonIds, currentLessonId
          (where HEAD sits, or null before any lesson was opened).
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { findNextOptionIndex } from '$lib/components/ui/segmented-switch/switch-keys';
	import {
		computeCourseLineLayout,
		type CourseLineModule,
		type CourseLineStation,
		type StationState
	} from '$lib/home/course-line-layout';

	let {
		modules,
		finishedLessonIds,
		currentLessonId
	}: {
		modules: CourseLineModule[];
		finishedLessonIds: string[];
		currentLessonId: string | null;
	} = $props();

	/** The box's measured width in CSS pixels; 0 until it is measured. */
	let boxWidth = $state(0);

	const layout = $derived(
		computeCourseLineLayout(
			modules,
			finishedLessonIds,
			currentLessonId,
			boxWidth > 0 ? boxWidth : undefined
		)
	);
	const doneCount = $derived(layout.stations.filter((station) => station.state !== 'todo').length);

	/** The station links, in order, so the arrow keys can move focus between them. */
	let stationLinks: (HTMLElement | SVGElement | null)[] = $state([]);

	/** The station the mouse is over, and the one that has keyboard focus. */
	let hoveredStationId: string | null = $state(null);
	let focusedStationId: string | null = $state(null);

	/** True after Esc, until the pointer or focus moves to another station. */
	let isTooltipDismissed = $state(false);

	/** How long the tooltip stays after the pointer leaves a station (time to reach it). */
	const tooltipCloseDelayInMilliseconds = 100;
	let tooltipCloseTimer: ReturnType<typeof setTimeout> | undefined;

	/** The station that was focused last: the one Tab lands on when the line is entered. */
	let rovingStationId: string | null = $state(null);

	/** The position of the one station that is in the tab order. */
	const tabbableIndex = $derived(findTabbableIndex());

	/** The station whose tooltip is shown: hovered first, else focused; none after Esc. */
	const tooltipStation = $derived(
		isTooltipDismissed
			? undefined
			: layout.stations.find((station) => station.id === (hoveredStationId ?? focusedStationId))
	);

	/** Words for each state, read by screen readers and shown in the tooltip. */
	const stateWords: Record<StationState, string> = {
		done: 'done',
		current: 'current lesson',
		todo: 'not started'
	};

	/**
	 * Finds the station that Tab lands on: the last focused one, else the current lesson, else
	 * the first.
	 * @returns that station's position in the line
	 */
	function findTabbableIndex(): number {
		const roving = layout.stations.findIndex((station) => station.id === rovingStationId);
		if (roving >= 0) {
			return roving;
		}
		const current = layout.stations.findIndex((station) => station.state === 'current');
		return current >= 0 ? current : 0;
	}

	/**
	 * Moves focus to another station when an arrow, Home or End key is pressed.
	 * @param keyEvent - the key press
	 * @param stationIndex - the position of the station that has focus
	 */
	function handleStationKey(keyEvent: KeyboardEvent, stationIndex: number): void {
		if (keyEvent.key === 'Escape') {
			isTooltipDismissed = true;
			return;
		}
		const nextIndex = findNextOptionIndex(stationIndex, keyEvent.key, layout.stations.length);
		if (nextIndex === null) {
			return;
		}
		keyEvent.preventDefault();
		stationLinks[nextIndex]?.focus();
	}

	/**
	 * Remembers which station has focus.
	 * @param station - the station that got focus
	 */
	function handleStationFocus(station: CourseLineStation): void {
		isTooltipDismissed = false;
		focusedStationId = station.id;
		rovingStationId = station.id;
	}

	/**
	 * Shows a station's tooltip when the pointer reaches it.
	 * @param station - the station under the pointer
	 */
	function handleStationPointerEnter(station: CourseLineStation): void {
		clearTimeout(tooltipCloseTimer);
		isTooltipDismissed = false;
		hoveredStationId = station.id;
	}

	/** Lets the tooltip go a moment after the pointer leaves, so it can move onto the tooltip. */
	function scheduleTooltipClose(): void {
		clearTimeout(tooltipCloseTimer);
		tooltipCloseTimer = setTimeout(() => {
			hoveredStationId = null;
		}, tooltipCloseDelayInMilliseconds);
	}

	/** Keeps the tooltip while the pointer is on it (WCAG 1.4.13, hoverable). */
	function keepTooltip(): void {
		clearTimeout(tooltipCloseTimer);
	}

	// A waiting close must not fire after the line is gone.
	$effect(() => () => clearTimeout(tooltipCloseTimer));

	/**
	 * Builds the words a screen reader says for one station.
	 * @param station - the station
	 * @returns e.g. "05, Status, stage, commit: the three areas, Your daily loop, current lesson"
	 */
	function describeStation(station: CourseLineStation): string {
		return `${station.number}, ${station.title}, ${station.moduleTitle}, ${stateWords[station.state]}`;
	}

	/**
	 * Finds how far the tooltip shifts sideways, so it stays inside the box near the edges.
	 * @param station - the station the tooltip points at
	 * @returns a CSS translate percentage
	 */
	function findTooltipShift(station: CourseLineStation): string {
		const share = station.x / layout.width;
		if (share < 0.15) {
			return '0%';
		}
		return share > 0.85 ? '-100%' : '-50%';
	}
</script>

<section aria-label="Course line" class="rounded-medium border bg-surface px-5 pt-3 pb-2">
	<div class="relative" bind:clientWidth={boxWidth}>
		<!-- Drawn at real size: one SVG unit is one CSS pixel. -->
		<svg
			width={layout.width}
			height={layout.height}
			viewBox="0 0 {layout.width} {layout.height}"
			role="group"
			aria-label="Course line: {doneCount} of {layout.stations.length} lessons done"
			class="block max-w-none"
		>
			<path class="track-rest" d={layout.trackPath} />
			{#if layout.doneTrackPath !== null}
				<path class="track-done" d={layout.doneTrackPath} />
			{/if}
			{#each layout.chevrons as chevron (chevron.points)}
				<polyline
					class={chevron.isDone ? 'chevron chevron-done' : 'chevron'}
					points={chevron.points}
				/>
			{/each}
			{#each layout.moduleLabels as label (label.moduleId)}
				<!-- Hidden from screen readers: each station's label already names its module. -->
				<text
					class="module-name type-label-mono-small"
					x={label.x}
					y={label.y}
					text-anchor={label.anchor}
					aria-hidden="true"
				>
					{label.shownName}
				</text>
			{/each}
			{#if layout.head !== null}
				<g class="head" aria-hidden="true">
					<circle class="head-halo" cx={layout.head.x} cy={layout.head.y} r="9" />
					<rect
						class="head-marker"
						x={layout.head.x - 14}
						y={layout.head.y - 20}
						width="28"
						height="6"
						rx="1"
					/>
					<text
						class="head-text type-label-mono-small"
						x={layout.head.x}
						y={layout.head.y - 15}
						text-anchor="middle"
					>
						HEAD
					</text>
				</g>
			{/if}
			{#each layout.stations as station, stationIndex (station.id)}
				<a
					bind:this={stationLinks[stationIndex]}
					href={resolve('/lessons/[lessonId]', { lessonId: station.id })}
					tabindex={stationIndex === tabbableIndex ? 0 : -1}
					aria-label={describeStation(station)}
					aria-current={station.state === 'current' ? 'step' : undefined}
					class="station"
					onkeydown={(keyEvent) => handleStationKey(keyEvent, stationIndex)}
					onfocus={() => handleStationFocus(station)}
					onblur={() => (focusedStationId = null)}
					onpointerenter={() => handleStationPointerEnter(station)}
					onpointerleave={scheduleTooltipClose}
				>
					<circle class="focus-ring" cx={station.x} cy={station.y} r="10" />
					{#if station.state === 'done'}
						<circle class="dot-done" cx={station.x} cy={station.y} r="4" />
					{:else if station.state === 'current'}
						<circle class="dot-current" cx={station.x} cy={station.y} r="5.5" />
					{:else}
						<circle class="dot-todo" cx={station.x} cy={station.y} r="3.5" />
					{/if}
					<circle class="hit-area" cx={station.x} cy={station.y} r="12" />
				</a>
			{/each}
		</svg>
		{#if tooltipStation !== undefined}
			<div
				aria-hidden="true"
				class="absolute z-10 flex w-max max-w-72 flex-col gap-0.5 rounded-medium border bg-surface px-3 py-2"
				style:left="{tooltipStation.x}px"
				style:top="calc({tooltipStation.y}px + var(--space-3))"
				onpointerenter={keepTooltip}
				onpointerleave={scheduleTooltipClose}
				style:transform="translateX({findTooltipShift(tooltipStation)})"
			>
				<span class="type-label-mono text-ink-muted">
					{tooltipStation.number} · {stateWords[tooltipStation.state]}
				</span>
				<span class="type-small text-ink">{tooltipStation.title}</span>
				<span class="type-label-mono-small text-ink-muted">{tooltipStation.moduleTitle}</span>
			</div>
		{/if}
	</div>
</section>

<style>
	.track-rest,
	.track-done {
		fill: none;
		stroke-linejoin: round;
	}

	.track-rest {
		stroke: var(--border-strong);
		stroke-width: 1.5;
	}

	.track-done {
		stroke: var(--ink);
		stroke-width: 2;
	}

	.chevron {
		fill: none;
		stroke: var(--border-strong);
		stroke-width: 1.2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.chevron-done {
		stroke: var(--ink);
	}

	.module-name {
		fill: var(--ink-faint);
	}

	.head {
		pointer-events: none;
	}

	.head-halo,
	.head-marker {
		fill: var(--highlight-soft);
	}

	.head-text {
		fill: var(--ink);
	}

	.station {
		outline: none;
		cursor: pointer;
	}

	.focus-ring {
		fill: none;
		stroke: transparent;
		stroke-width: 2;
	}

	.station:focus-visible .focus-ring {
		stroke: var(--primary);
	}

	.dot-done {
		fill: var(--ink);
	}

	.dot-current {
		fill: var(--highlight);
		stroke: var(--ink);
		stroke-width: 2;
	}

	.dot-todo {
		fill: var(--surface);
		stroke: var(--border-strong);
		stroke-width: 1.5;
	}

	.hit-area {
		fill: transparent;
	}
</style>
