<!--
  HistoryView.svelte
  The History panel's content: the history map only, with no heading and no Expand button,
  because the lesson screen's folding panel provides the header. The map keeps its zoom
  buttons and follows HEAD once the history is too long to read whole.

  Input: snapshot (the repo state, or null while it loads).
-->
<script lang="ts">
	import type { RepoSnapshot } from '@gitremastered/course-engine/types/repo-snapshot';
	import HistoryMap from './HistoryMap.svelte';

	let { snapshot }: { snapshot: RepoSnapshot | null } = $props();
</script>

<div class="flex h-full min-h-0 flex-col">
	<HistoryMap {snapshot} showHeading={false} />
</div>
