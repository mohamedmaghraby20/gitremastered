<!--
  HistoryMap.svelte
  The metro-map history from docs/DESIGN.md, drawn with Svelte Flow: small commit stations,
  oldest on the left, one row per line of work. HEAD's line of work is solid; another branch
  bends off its commit and runs parallel, dotted (MetroTrack); a dashed track leads to the
  faded "next commit" station. HEAD shows as "HEAD → main" text above its commit, branch
  labels sit on branch tips, and each commit shows its short hash. A commit no branch reaches
  any more keeps its place, faded. Placement comes from history-layout.ts.
  The map is for looking only: no dragging, connecting or selecting. It can be zoomed with
  the buttons, the mouse wheel or a trackpad pinch, and dragged to look around. After each
  change the view shows the whole history, or follows HEAD once the history is too long to
  read whole (FollowHead).

  Inputs: snapshot (the repo state, or null while it loads),
          headerAside (optional: shown at the right of the "History" heading, e.g. Expand),
          headingLevel (optional: 3 by default; 2 when the map is the main thing on screen),
          showHeading (optional: false hides the "History" heading, for the folding panel).
-->
<script lang="ts">
	import '@xyflow/svelte/dist/style.css';
	import type { Snippet } from 'svelte';
	import { Controls, SvelteFlow, type Edge, type Node } from '@xyflow/svelte';
	import type { RepoSnapshot } from '@gitremastered/course-engine/types/repo-snapshot';
	import {
		buildHistoryGraph,
		placeStations,
		type PlacedStation
	} from '$lib/visualizer/history-layout';
	import { chooseTrackStyle, findHeadRow } from '$lib/visualizer/track-style';
	import CommitStation from './CommitStation.svelte';
	import MetroTrack from './MetroTrack.svelte';
	import FollowHead from './FollowHead.svelte';

	let {
		snapshot,
		headerAside,
		headingLevel = 3,
		showHeading = true
	}: {
		snapshot: RepoSnapshot | null;
		headerAside?: Snippet;
		headingLevel?: 2 | 3;
		showHeading?: boolean;
	} = $props();

	const nodeTypes = { station: CommitStation };
	const edgeTypes = { metro: MetroTrack };

	/** How far the map zooms out (to see long histories) and in (to read labels). */
	const zoomLimits = { minZoom: 0.25, maxZoom: 2 };

	let nodes: Node[] = $state.raw([]);
	let edges: Edge[] = $state.raw([]);
	let placedStations: PlacedStation[] = $state.raw([]);
	let mapWidth = $state(0);
	let mapHeight = $state(0);

	/**
	 * Builds and places the map for a snapshot, then hands it to Svelte Flow.
	 * @param currentSnapshot - the repo state
	 */
	function drawHistory(currentSnapshot: RepoSnapshot): void {
		const graph = buildHistoryGraph(currentSnapshot);
		const newStations = placeStations(graph, currentSnapshot);
		const rowOfStation = new Map(newStations.map((station) => [station.id, station.y]));
		const headRow = findHeadRow(newStations);
		placedStations = newStations;
		nodes = newStations.map((station) => ({
			id: station.id,
			type: 'station',
			position: { x: station.x, y: station.y },
			data: { ...station.data, isOnHeadRow: station.y === headRow },
			draggable: false,
			selectable: false
		}));
		edges = graph.tracks.map((track) => ({
			id: track.id,
			source: track.fromId,
			target: track.toId,
			// Straight inside one row; between rows it bends at an angle, like a metro line.
			type: 'metro',
			class: chooseTrackStyle(track, rowOfStation, headRow),
			selectable: false
		}));
	}

	$effect(() => {
		if (snapshot !== null) {
			drawHistory(snapshot);
		}
	});
</script>

<section aria-label="History" class="history-map flex min-h-40 flex-1 flex-col">
	{#if showHeading}
		<div class="flex items-center justify-between gap-2 px-3.5 pt-2">
			<svelte:element this={`h${headingLevel}`} class="type-caption m-0 text-ink-muted">
				History
			</svelte:element>
			{@render headerAside?.()}
		</div>
	{/if}
	<div class="min-h-0 flex-1" bind:clientWidth={mapWidth} bind:clientHeight={mapHeight}>
		<SvelteFlow
			bind:nodes
			bind:edges
			{nodeTypes}
			{edgeTypes}
			{...zoomLimits}
			proOptions={{ hideAttribution: true }}
			nodesDraggable={false}
			nodesConnectable={false}
			elementsSelectable={false}
			nodesFocusable={false}
			edgesFocusable={false}
		>
			<Controls showLock={false} orientation="horizontal" position="bottom-left" />
			<FollowHead stations={placedStations} viewSize={{ width: mapWidth, height: mapHeight }} />
		</SvelteFlow>
	</div>
</section>

<style>
	/* Svelte Flow draws on a transparent background so the board shows through. */
	.history-map :global(.svelte-flow) {
		--xy-background-color: transparent;
		--xy-node-background-color-default: transparent;
		--xy-node-border-default: none;
	}

	/* The zoom buttons in our tokens instead of Svelte Flow's own colors. */
	.history-map :global(.svelte-flow__controls) {
		--xy-controls-button-background-color: var(--surface);
		--xy-controls-button-background-color-hover: var(--surface-sunken);
		--xy-controls-button-color: var(--ink);
		--xy-controls-button-color-hover: var(--ink);
		--xy-controls-button-border-color: var(--border);
		--xy-controls-box-shadow: none;
		border: 1px solid var(--border);
		border-radius: var(--radius-small);
		overflow: hidden;
	}

	/* HEAD's line of work: solid. */
	.history-map :global(.commit-track path) {
		stroke: var(--git-branch);
		stroke-width: 2px;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* Another branch, and the bend where it leaves or rejoins a row: dotted grey. */
	.history-map :global(.branch-track path) {
		stroke: var(--git-branch-alt);
		stroke-width: 2.5px;
		stroke-dasharray: 1 5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* The lines to the commit you have not made yet and to commits no branch reaches:
	   thin, dashed and in the second branch's grey (at least 3:1, so no extra fading). */
	.history-map :global(.next-track path),
	.history-map :global(.lost-track path) {
		stroke: var(--git-branch-alt);
		stroke-width: 1.5px;
		stroke-dasharray: 3 4;
	}
</style>
