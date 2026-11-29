<!--
  SidebarFull.svelte
  The full, 248px-wide side panel: the main links with an icon and their text, progress along
  the chosen path ("Pro path" with a bar), the lessons of the module the student is in, and the
  book credit. On lesson pages it has a button that folds it back to the rail.
  Inputs: currentPath (the path of the page on screen),
          onfold (optional: folds the panel to the rail; no button without it).
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { progress } from '$lib/stores/progress';
	import { isLinkActive, mainLinks } from '$lib/navigation/navigation-links';
	import { buildProModules, findCurrentModule } from '$lib/course-map/course-map-data';
	import { countPathProgress } from '$lib/progress/learning-summary';
	import { ProgressBar } from '$lib/components/ui/progress-bar';
	import NavigationIcon from './NavigationIcon.svelte';
	import SidebarModuleLessons from './SidebarModuleLessons.svelte';

	let { currentPath, onfold }: { currentPath: string; onfold?: () => void } = $props();

	const modules = $derived(buildProModules($progress));
	const currentModule = $derived(findCurrentModule(modules));
	const allLessonIds = $derived(modules.flatMap((group) => group.rows.map((row) => row.id)));
	const pathProgress = $derived(countPathProgress($progress, allLessonIds));
	const pathLabel = $derived($progress.chosenPathId === 'book-path' ? 'Book path' : 'Pro path');
</script>

<nav
	aria-label="Main"
	class="flex w-62 shrink-0 flex-col gap-6 overflow-y-auto border-r bg-surface-sunken p-3"
>
	<ul class="flex flex-col gap-0.5">
		{#each mainLinks as link (link.href)}
			{@const isActive = isLinkActive(currentPath, link.href)}
			<li>
				<a
					href={resolve(link.href)}
					aria-current={isActive ? 'page' : undefined}
					class={[
						'type-small flex h-8.5 items-center gap-2.5 rounded-medium border px-2.5',
						isActive
							? 'border-border-strong bg-surface font-medium text-ink'
							: 'border-transparent text-ink-muted hover:text-ink'
					]}
				>
					<NavigationIcon name={link.icon} />
					{link.label}
				</a>
			</li>
		{/each}
	</ul>

	<div class="px-2.5">
		<ProgressBar
			label={pathLabel}
			doneCount={pathProgress.doneCount}
			totalCount={pathProgress.totalCount}
		/>
	</div>

	{#if currentModule !== undefined}
		<SidebarModuleLessons group={currentModule} {currentPath} />
	{/if}

	<div class="mt-auto flex items-center justify-between gap-2 px-2.5">
		<p class="type-caption m-0 font-normal text-ink-muted">Built on Pro Git · CC BY-NC-SA</p>
		{#if onfold !== undefined}
			<button
				type="button"
				onclick={onfold}
				data-shape-toggle
				aria-label="Fold the side panel"
				title="Fold the side panel"
				class="grid size-8 shrink-0 cursor-pointer place-items-center rounded-medium text-ink-muted hover:bg-surface hover:text-ink"
			>
				<svg
					class="size-3.5"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<rect x="3" y="4" width="18" height="16" rx="2" />
					<path d="M9 4v16M15 10l-2 2 2 2" />
				</svg>
			</button>
		{/if}
	</div>
</nav>
