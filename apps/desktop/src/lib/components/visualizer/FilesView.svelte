<!--
  FilesView.svelte
  The Files panel's content (docs/DESIGN.md "Files panel"): three narrow cards, Working tree →
  Staging area → Repository, joined by drawn arrows labeled "add" and "commit". The cards
  have a fixed height and, with the arrows, span about 80% of the panel, centered, so the panel
  never jumps and the cards grow with it. Files are small chips: the
  name (ending in "…" when long, full name as the tooltip) and a muted word for what happened
  to it (edited, new, deleted, …); the Repository card shows the total
  and the newest four commits. A file that just arrived in a card slides in once.
  While a merge or rebase waits, or work is stashed, a strip above the cards says so (WorkStatus).
  It has no header and no fold control: the lesson screen's folding panel provides those.

  Inputs: snapshot (the repo state, or null while it loads),
          lastCommandLine (optional: the last command the student ran, to light its arrow).
-->
<script lang="ts">
	import type { RepoSnapshot } from '@gitremastered/course-engine/types/repo-snapshot';
	import {
		findNewSheets,
		sheetKey,
		sortFilesIntoZones,
		type DeskZones,
		type FileSheetInfo
	} from '$lib/visualizer/area-zones';
	import { findFilesArrow } from '$lib/visualizer/last-command';
	import FilesArrow from './FilesArrow.svelte';
	import FilesCard from './FilesCard.svelte';
	import WorkStatus from './WorkStatus.svelte';

	let {
		snapshot,
		lastCommandLine = null
	}: { snapshot: RepoSnapshot | null; lastCommandLine?: string | null } = $props();

	const emptyZones: DeskZones = {
		working: [],
		staging: [],
		repository: { commitCount: 0, latestCommits: [] }
	};
	const zones = $derived(snapshot === null ? emptyZones : sortFilesIntoZones(snapshot));
	const litArrow = $derived(findFilesArrow(lastCommandLine));

	// Not reactive on purpose: it only remembers the last zones to spot newly arrived files.
	let previousZones: DeskZones | null = null;
	let justMovedKeys: Set<string> = $state(new Set());

	$effect(() => {
		const currentZones = zones;
		justMovedKeys = findNewSheets(previousZones, currentZones);
		previousZones = currentZones;
	});

	/**
	 * The tooltip of a file chip: its full name and what happened to it.
	 * @param sheet - the file
	 * @returns e.g. "notes.txt · edited"
	 */
	function describeFile(sheet: FileSheetInfo): string {
		return `${sheet.path} · ${sheet.label}`;
	}
</script>

<div class="files-view @container" role="group" aria-label="Files">
	<WorkStatus {snapshot} />
	<div
		class={[
			'mx-auto grid w-4/5 grid-cols-[minmax(6rem,1fr)_3rem_minmax(6rem,1fr)_3rem_minmax(6rem,1fr)] px-2 py-6 @max-[36rem]:w-full @max-[36rem]:grid-cols-[minmax(0,1fr)_2.25rem_minmax(0,1fr)_2.25rem_minmax(0,1fr)]'
		]}
	>
		<FilesCard
			name="Working tree"
			hint="What you're editing"
			tone="working"
			count={zones.working.length}
		>
			{#if zones.working.length === 0}
				<li class="type-label-mono-small my-auto text-ink-faint">Clean</li>
			{/if}
			{#each zones.working as sheet (sheet.path)}
				<li
					class={[
						'file-chip type-label-mono-small rounded-small bg-surface px-1',
						sheet.label === 'conflict'
							? 'border-2 border-warning'
							: 'border border-dashed border-git-working',
						justMovedKeys.has(sheetKey('working', sheet.path)) && 'just-moved'
					]}
					data-just-moved={justMovedKeys.has(sheetKey('working', sheet.path))}
					title={describeFile(sheet)}
				>
					<span class="truncate">{sheet.path}</span>
					<span
						class={[
							'ml-1 shrink-0',
							sheet.label === 'conflict' ? 'font-medium text-warning' : 'text-ink-muted'
						]}
					>
						{sheet.label}
					</span>
				</li>
			{/each}
		</FilesCard>

		<FilesArrow label="add" command="git add" hasJustRun={litArrow === 'add'} />

		<FilesCard
			name="Staging area"
			hint="Picked for the next commit"
			tone="staging"
			count={zones.staging.length}
		>
			{#if zones.staging.length === 0}
				<li class="type-label-mono-small my-auto text-git-staging-edge">Empty</li>
			{/if}
			{#each zones.staging as sheet (sheet.path)}
				<li
					class={[
						'file-chip type-label-mono-small rounded-small bg-git-staging px-1 text-on-highlight',
						justMovedKeys.has(sheetKey('staging', sheet.path)) && 'just-moved'
					]}
					data-just-moved={justMovedKeys.has(sheetKey('staging', sheet.path))}
					title={describeFile(sheet)}
				>
					<span class="truncate">{sheet.path}</span>
					<span class="ml-1 shrink-0 opacity-75">{sheet.label}</span>
				</li>
			{/each}
		</FilesCard>

		<FilesArrow label="commit" command="git commit" hasJustRun={litArrow === 'commit'} />

		<FilesCard
			name="Repository"
			hint="Every commit you have saved"
			tone="repository"
			count={zones.repository.commitCount}
		>
			{#each zones.repository.latestCommits as commitCard (commitCard.shortId)}
				<li
					class="type-label-mono-small truncate"
					title={`${commitCard.shortId} ${commitCard.message}`}
				>
					<span class="mr-1 opacity-75">{commitCard.shortId}</span><span>{commitCard.message}</span>
				</li>
			{/each}
		</FilesCard>
	</div>
</div>

<style>
	/* Every chip has one height, so rows line up in all three cards; name and word on one line. */
	.file-chip {
		display: flex;
		flex: none;
		align-items: center;
		min-width: 0;
		height: calc(var(--space-4) + var(--space-1) / 2);
	}

	/* A file that just arrived slides in from the left once. Instant with reduce motion. */
	.just-moved {
		animation: chip-arrive var(--duration-visual) ease-out;
	}

	@keyframes chip-arrive {
		from {
			opacity: 0;
			transform: translateX(calc(-1 * var(--space-2)));
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
</style>
