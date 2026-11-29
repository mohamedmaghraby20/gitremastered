<!--
  PracticeColumn.svelte
  The right side of the lesson screen: three folding panels, Files, History and Terminal
  (docs/DESIGN.md "Folding panels"). Each folds on its own; "only this" folds the two others.
  Folded panels shrink to their header, so the open ones share the height and the terminal
  never covers the history. A folded terminal is only hidden: its shell keeps running.
  The panels are the same in a small window; only their default folding differs there.

  Inputs: practiceId (the lesson ID), session (the lesson's practice session),
          snapshot (the latest repo snapshot, or null),
          foldedPanels (the folded panels), onfoldchange (called with the new folded panels).
-->
<script lang="ts">
	import type { PracticeSession } from '$lib/practice/practice-session.svelte';
	import type { RepoSnapshot } from '@gitremastered/course-engine/types/repo-snapshot';
	import type { LessonPanelId } from '$lib/stores/progress';
	import PracticeTerminal from '$lib/components/terminal-view/PracticeTerminal.svelte';
	import FilesView from '$lib/components/visualizer/FilesView.svelte';
	import HistoryView from '$lib/components/visualizer/HistoryView.svelte';
	import CaptionBar from '$lib/components/visualizer/CaptionBar.svelte';
	import { FoldingPanel } from '$lib/components/ui/folding-panel';
	import { describeFilesSummary, describeHistorySummary } from '$lib/visualizer/panel-summaries';
	import { showOnlyPanel, togglePanel } from '$lib/stores/lesson-view';

	let {
		practiceId,
		session,
		snapshot,
		foldedPanels,
		onfoldchange
	}: {
		practiceId: string;
		session: PracticeSession;
		snapshot: RepoSnapshot | null;
		foldedPanels: LessonPanelId[];
		onfoldchange: (foldedPanels: LessonPanelId[]) => void;
	} = $props();

	/** Files keeps its own small height, unless it is the only open panel (then it fills). */
	const isFilesAlone = $derived(
		foldedPanels.includes('history') && foldedPanels.includes('terminal')
	);

	/**
	 * Folds or unfolds one panel.
	 * @param panelId - the panel whose header was clicked
	 */
	function toggle(panelId: LessonPanelId): void {
		onfoldchange(togglePanel(foldedPanels, panelId));
	}

	/**
	 * Keeps one panel open and folds the others.
	 * @param panelId - the panel whose "only this" button was clicked
	 */
	function showOnly(panelId: LessonPanelId): void {
		onfoldchange(showOnlyPanel(panelId));
	}

	/**
	 * Passes a typed command line to the session, for the caption.
	 * @param commandLine - the line the student entered
	 */
	function recordCommand(commandLine: string): void {
		session.recordCommandLine(commandLine);
	}
</script>

<section aria-label="Practice" class="flex h-full min-w-0 flex-1 flex-col gap-2 p-3">
	<FoldingPanel
		title="Files"
		summary={describeFilesSummary(snapshot)}
		isFolded={foldedPanels.includes('files')}
		ontoggle={() => toggle('files')}
		onshowonly={() => showOnly('files')}
		grow={isFilesAlone ? 1 : null}
	>
		<FilesView {snapshot} lastCommandLine={session.lastCaption?.commandLine ?? null} />
		<CaptionBar caption={session.lastCaption} />
	</FoldingPanel>
	<FoldingPanel
		title="History"
		summary={describeHistorySummary(snapshot)}
		isFolded={foldedPanels.includes('history')}
		ontoggle={() => toggle('history')}
		onshowonly={() => showOnly('history')}
		grow={1}
	>
		<HistoryView {snapshot} />
	</FoldingPanel>
	<FoldingPanel
		title="Terminal"
		summary={`~/practice/${practiceId}/project`}
		isFolded={foldedPanels.includes('terminal')}
		ontoggle={() => toggle('terminal')}
		onshowonly={() => showOnly('terminal')}
		grow={1.3}
		tone="terminal"
	>
		<PracticeTerminal
			{practiceId}
			practiceFolderPath={session.practiceFolderPath}
			statusMessage={session.statusMessage}
			onCommand={recordCommand}
			isEmbedded
		/>
	</FoldingPanel>
</section>
