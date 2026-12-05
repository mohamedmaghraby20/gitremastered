<!--
  CourseSection.svelte
  "73 lessons on one line": the Pro path / Book path switch, the course line and the module table.
  It holds which module is picked (stays) and which is previewed (while pointing at a table row).
  Props: modules (the Pro path's modules), lessonCount.
-->
<script lang="ts">
	import CourseLine from './CourseLine.svelte';
	import ModuleTable from './ModuleTable.svelte';
	import type { ModuleFact } from '$lib/course/course-facts';

	let { modules, lessonCount }: { modules: ModuleFact[]; lessonCount: number } = $props();

	let pickedModule = $state(0);
	let previewedModule = $state<number | null>(null);
	let path = $state<'pro' | 'book'>('pro');

	let litModule = $derived(previewedModule ?? pickedModule);

	/** Picks a module; it stays lit until another is picked. */
	function pick(moduleIndex: number): void {
		pickedModule = moduleIndex;
		previewedModule = null;
	}
</script>

<section id="course" class="page-column course" aria-labelledby="course-heading">
	<div class="header">
		<h2 id="course-heading" class="display-section">
			{lessonCount} lessons on one line, <span class="heading-quiet">nothing locked</span>
		</h2>
		<div class="path-switch" role="group" aria-label="Path">
			<button
				type="button"
				aria-pressed={path === 'pro'}
				class:on={path === 'pro'}
				onclick={() => (path = 'pro')}
			>
				Pro path
			</button>
			<button
				type="button"
				aria-pressed={path === 'book'}
				class:on={path === 'book'}
				onclick={() => (path = 'book')}
			>
				Book path
			</button>
		</div>
	</div>
	<CourseLine {modules} {litModule} onPick={pick} />
	<ModuleTable
		{modules}
		picked={pickedModule}
		onPick={pick}
		onPreview={(moduleIndex: number | null) => (previewedModule = moduleIndex)}
	/>
	<p class="path-note">
		{#if path === 'pro'}
			Pro path: lessons in the order you need them at work. Pick a module to light it up on the
			line.
		{:else}
			Book path: the same lessons in Pro Git chapter order, chapters 1 to 8 and 10.
		{/if}
	</p>
</section>

<style>
	.course {
		display: flex;
		flex-direction: column;
		gap: var(--space-8);
		padding-block: var(--space-section); /* room above (after the ink band) and below */
	}

	.header {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--space-5);
	}

	.header h2 {
		max-width: var(--reading-column-width);
	}

	.path-switch {
		display: flex;
		gap: var(--space-1);
		padding: var(--space-1);
		border-radius: var(--radius-control);
		background: var(--surface);
		border: 1px solid var(--border);
	}

	.path-switch button {
		padding: var(--space-2) var(--space-3);
		border: 0;
		border-radius: var(--radius-large);
		background: transparent;
		color: var(--ink);
		font-family: var(--type-button-family);
		font-size: var(--type-small-size);
		font-weight: var(--type-button-weight);
		cursor: pointer;
		transition: background-color var(--duration-base) ease-out;
	}

	.path-switch button.on {
		background: var(--primary);
		color: var(--on-primary);
	}

	.path-note {
		margin: 0;
		font-size: var(--type-body-small-size);
		color: var(--ink-faint);
	}
</style>
