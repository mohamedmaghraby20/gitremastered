<!--
  HomeTitleRow.svelte
  The Home screen's first row: the path's name as the page heading, a line under it like
  "3 of 73 lessons done · Orientation finished", and the Pro / Book switch at the right.

  Inputs: pathTitle (e.g. "Pro path"), doneCount, totalCount (lessons of this path),
          lastFinishedModuleTitle (or null), chosenPathId, onPathChange (called with the new path).
-->
<script lang="ts">
	import type { CoursePathId } from '$lib/stores/progress';
	import { SegmentedSwitch, type SegmentedSwitchOption } from '$lib/components/ui/segmented-switch';

	let {
		pathTitle,
		doneCount,
		totalCount,
		lastFinishedModuleTitle,
		chosenPathId,
		onPathChange
	}: {
		pathTitle: string;
		doneCount: number;
		totalCount: number;
		lastFinishedModuleTitle: string | null;
		chosenPathId: CoursePathId;
		onPathChange: (pathId: CoursePathId) => void;
	} = $props();

	const pathOptions: SegmentedSwitchOption<CoursePathId>[] = [
		{ value: 'pro-path', label: 'Pro' },
		{ value: 'book-path', label: 'Book' }
	];

	/** "3 of 73 lessons done", then " · Orientation finished" once a module is finished. */
	const summary = $derived(
		lastFinishedModuleTitle === null
			? `${doneCount} of ${totalCount} lessons done`
			: `${doneCount} of ${totalCount} lessons done · ${lastFinishedModuleTitle} finished`
	);
</script>

<div class="flex flex-wrap items-end justify-between gap-4">
	<div class="flex flex-col gap-1">
		<h1 class="type-h1 m-0">{pathTitle}</h1>
		<p class="type-label-mono m-0 text-ink-muted">{summary}</p>
	</div>
	<SegmentedSwitch
		groupLabel="Path"
		options={pathOptions}
		value={chosenPathId}
		onchange={onPathChange}
	/>
</div>
