<!--
  CourseLine.svelte
  The whole course as one line of stations, rounded like the app's home screen. Each station has a
  large invisible target, so sweeping the pointer along a row fills one station after another;
  clicking a station picks its module. The card uses the yellow index cursor.
  Props: modules (titles and lesson counts), litModule (the module to light), onPick (called with a module index).
-->
<script lang="ts">
	import { buildCourseLine } from '$lib/course/course-line';
	import type { ModuleFact } from '$lib/course/course-facts';

	let {
		modules,
		litModule,
		onPick
	}: { modules: ModuleFact[]; litModule: number; onPick: (moduleIndex: number) => void } = $props();

	let layout = $derived(buildCourseLine(modules));
	let lit = $derived(modules[litModule]);
</script>

<div class="line-card">
	<p class="lit-label">
		<span class="lit-number">{String(litModule + 1).padStart(2, '0')}</span>
		<span class="lit-title">{lit.title}</span>
		<span class="lit-count">{lit.lessonCount} lessons</span>
	</p>
	<div class="scroll">
		<svg
			viewBox={`0 0 ${layout.width} ${layout.height}`}
			role="img"
			aria-label={`The course line: ${layout.stations.length} lessons in ${modules.length} modules`}
		>
			<path class="track" d={layout.path} />
			{#each layout.stations as station, index (index)}
				<g class="station-target" onclick={() => onPick(station.moduleIndex)} role="presentation">
					<title>
						{String(station.moduleIndex + 1).padStart(2, '0')}
						{modules[station.moduleIndex].title}
					</title>
					<circle class="target" cx={station.x} cy={station.y} r="22" />
					<circle
						class={['station', { lit: station.moduleIndex === litModule }]}
						cx={station.x}
						cy={station.y}
						r={station.moduleIndex === litModule ? 8 : 6}
					/>
				</g>
				{#if station.isFirstOfModule}
					<text
						class={['module-number', { lit: station.moduleIndex === litModule }]}
						x={station.x - 8}
						y={station.y - 16}
					>
						{String(station.moduleIndex + 1).padStart(2, '0')}
					</text>
				{/if}
			{/each}
		</svg>
	</div>
</div>

<style>
	.line-card {
		padding: var(--space-5) var(--space-4) var(--space-6);
		border-radius: var(--radius-card);
		background: var(--surface);
		border: 1px solid var(--border);
		/* The yellow index arrow; its tip (17, 28) is the click point. */
		cursor:
			url('/cursors/index-arrow.svg') 17 28,
			pointer;
	}

	.lit-label {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--space-3);
		margin: 0;
		padding: 0 var(--space-3) var(--space-2);
	}

	.lit-number {
		padding: var(--space-1) var(--space-2);
		border-radius: var(--radius-medium);
		background: var(--highlight);
		color: var(--on-highlight);
		font-family: var(--type-display-section-family);
		font-size: var(--type-h2-size);
		font-weight: 500;
	}

	.lit-title {
		font-family: var(--type-h3-family);
		font-size: var(--type-card-title-size);
		font-weight: var(--type-h3-weight);
	}

	.lit-count {
		font-family: var(--type-label-mono-family);
		font-size: var(--type-caption-size);
		color: var(--ink-faint);
	}

	.scroll {
		overflow-x: auto;
	}

	svg {
		display: block;
		width: 100%;
		min-width: 820px;
		height: auto;
	}

	.track {
		fill: none;
		stroke: color-mix(in srgb, var(--border-strong) 55%, var(--surface));
		stroke-width: 3;
		stroke-linejoin: round;
	}

	.station-target {
		cursor: inherit;
	}

	.target {
		fill: transparent;
	}

	.station {
		pointer-events: none;
		fill: var(--surface);
		stroke: var(--border-strong);
		stroke-width: 2;
		transition:
			r var(--duration-visual) ease-out,
			fill var(--duration-base) ease-out;
	}

	.station.lit,
	.station-target:hover .station {
		fill: var(--highlight);
		stroke: var(--ink);
	}

	.station-target:hover .station {
		r: 9px;
	}

	.module-number {
		font-family: var(--type-label-mono-family);
		font-size: var(--type-label-mono-size);
		fill: var(--ink-faint);
		pointer-events: none;
	}

	.module-number.lit {
		fill: var(--ink);
	}
</style>
