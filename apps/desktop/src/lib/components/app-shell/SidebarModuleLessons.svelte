<!--
  SidebarModuleLessons.svelte
  The side panel's lesson list: the module the student is in ("01 · Your daily loop" and a
  short "3 / 7" count), then its lessons drawn as a vertical commit line (docs/DESIGN.md
  "Progress marks"): an inked dot for a finished lesson, a highlighter dot with an ink ring for
  the current one, a hollow dot for one not started. Each mark also has a word for screen
  readers. The lesson on screen is set on a raised row.

  Inputs: group (the module and its lesson rows), currentPath (the page on screen).
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import type { LessonStatus, ModuleGroup } from '$lib/course-map/course-map-data';
	import { isLinkActive } from '$lib/navigation/navigation-links';

	let { group, currentPath }: { group: ModuleGroup; currentPath: string } = $props();

	const doneCount = $derived(group.rows.filter((row) => row.status === 'done').length);

	/** The word screen readers hear after each lesson's title. */
	const statusWords: Record<LessonStatus, string> = {
		done: 'done',
		current: 'current lesson',
		todo: 'not started'
	};
</script>

<div class="flex flex-col gap-2">
	<div class="flex items-baseline justify-between px-2.5">
		<span class="type-caption text-ink-muted">{group.numberLabel} · {group.title}</span>
		<span class="type-label-mono-small text-ink-muted">{doneCount} / {group.rows.length}</span>
	</div>
	<ul class="m-0 flex list-none flex-col p-0">
		{#each group.rows as row, rowIndex (row.id)}
			{@const lessonHref = resolve('/lessons/[lessonId]', { lessonId: row.id })}
			{@const isOnScreen = isLinkActive(currentPath, lessonHref)}
			{@const isFirst = rowIndex === 0}
			{@const isLast = rowIndex === group.rows.length - 1}
			<li class="relative">
				<!-- The line between the dots; inked up to the last finished lesson. -->
				<span
					aria-hidden="true"
					class={[
						'absolute left-3.5 w-0.5',
						isFirst ? 'top-4' : 'top-0',
						isLast ? 'h-4' : 'bottom-0',
						row.status === 'done' ? 'bg-ink-faint' : 'bg-border'
					]}
				></span>
				<a
					href={lessonHref}
					aria-current={isOnScreen ? 'page' : undefined}
					class={[
						'type-small relative grid grid-cols-[1.25rem_1fr] gap-2 rounded-medium border py-1.5 pr-2 pl-1',
						isOnScreen
							? 'border-border bg-surface font-medium text-ink'
							: 'border-transparent text-ink-muted hover:text-ink'
					]}
				>
					<span
						aria-hidden="true"
						class={[
							'mt-1.5 justify-self-center rounded-full',
							row.status === 'done' && 'size-2 bg-ink',
							row.status === 'current' && 'size-2.5 bg-highlight ring-2 ring-ink',
							row.status === 'todo' && 'size-2 bg-surface-sunken ring-1 ring-ink-faint'
						]}
					></span>
					<span>
						<span class="type-label-mono-small mr-1.5 text-ink-muted">{row.numberLabel ?? ''}</span>
						{row.title}
						<span class="sr-only">, {statusWords[row.status]}</span>
					</span>
				</a>
			</li>
		{/each}
	</ul>
</div>
