<!--
  MetroTrack.svelte
  One piece of track on the history map (a Svelte Flow custom edge), drawn like a metro line:
  straight inside a row, bending at an angle when a branch leaves its row or merges back.
  The path itself comes from metro-track.ts; the color and dashes come from the track's
  CSS class, set on the edge by HistoryMap.

  Input (from Svelte Flow): the edge's source and target positions.
-->
<script lang="ts">
	import { BaseEdge, type EdgeProps } from '@xyflow/svelte';
	import { buildMetroPath } from '$lib/visualizer/metro-track';

	let { sourceX, sourceY, targetX, targetY, interactionWidth, style }: EdgeProps = $props();

	const path = $derived(buildMetroPath(sourceX, sourceY, targetX, targetY));
</script>

<BaseEdge {path} {interactionWidth} {style} />
