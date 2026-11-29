<!--
  PracticeColumn.svelte
  The right side of the lesson screen: three folding panels, Files, History and Terminal
  (docs/DESIGN.md "Folding panels"). Each folds on its own. Files keeps one comfortable height and has no "only this" button;
  on History and Terminal, "only this" folds the two others and is a toggle: pressed again, it brings back the saved layout (folded panels and terminal height).
  Folded panels shrink to their header, so the open ones share the height and the terminal
  never covers the history. A folded terminal is only hidden: its shell keeps running.
  When History and Terminal are both open, a drag handle between them sets how the height is
  split (arrow keys work too); the split is remembered per student and never lets either vanish.
  The handle stays on the terminal whenever the terminal is open. One rule: dragging it up past
  where it can go folds Files, then History; dragging it down opens History, then Files.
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
	import {
		foldPanelAboveTerminal,
		openPanelAboveTerminal,
		toggleOnlyPanel,
		togglePanel,
		type ExpandState
	} from '$lib/stores/lesson-view';
	import { progress, savePanelSizes } from '$lib/stores/progress';
	import { ResizeHandle } from '$lib/components/ui/resize-handle';
	import {
		clampShare,
		defaultHistoryHeight,
		historyMinimumHeight,
		limitsForMinimumSizes,
		terminalMinimumHeight
	} from '$lib/layout/panel-sizes';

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

	/** The panel opened with "only this" and the layout to bring back, or null. */
	let expandState: ExpandState = $state(null);

	/** History's height (px) while dragging; it starts from the saved height. */
	let draggedHistoryHeight: number | undefined = $state(undefined);
	/** The height of the area History, the handle and Terminal share. */
	let splitAreaHeight = $state(0);
	const handleGaps = 16;
	/** The height History and Terminal split between them (px). */
	const splitSpace = $derived(Math.max(0, splitAreaHeight - handleGaps));
	/** History never gets shorter than its minimum, nor the terminal shorter than its own. */
	const historyLimits = $derived(
		limitsForMinimumSizes(splitSpace, historyMinimumHeight, terminalMinimumHeight)
	);
	/** History's height in px: the student's choice, or the comfortable default. */
	const wantedHistoryHeight = $derived(
		draggedHistoryHeight ?? $progress.historyHeight ?? defaultHistoryHeight
	);
	/*
	 * The same height as a share, for the flex split and the handle. Clamped on every redraw
	 * (first load, window resize, Files folding), so neither panel ever drops below its minimum.
	 * Because History keeps its height in px, space freed by folding Files goes to the terminal.
	 */
	const historyShare = $derived(
		splitSpace === 0 ? 50 : clampShare((wantedHistoryHeight / splitSpace) * 100, historyLimits)
	);
	const isHistoryFolded = $derived(foldedPanels.includes('history'));
	/** What the last push on the terminal handle did, e.g. "Files folded", read out by screen readers. */
	let foldMessage = $state('');
	/** The handle is always on an open terminal, so the student always has something to drag. */
	const showTerminalHandle = $derived(!foldedPanels.includes('terminal'));

	/**
	 * Turns History's share of the split back into its height in px.
	 * @param share - History's share in percent
	 * @returns the height in pixels
	 */
	function heightFromShare(share: number): number {
		return Math.round((share * splitSpace) / 100);
	}

	/**
	 * Shows a new History / Terminal split while the handle moves.
	 * @param share - History's share in percent
	 */
	function showHistoryShare(share: number): void {
		draggedHistoryHeight = heightFromShare(share);
	}

	/**
	 * Saves History's height once the drag or key press is done.
	 * @param share - History's share in percent
	 */
	function saveHistoryShare(share: number): void {
		draggedHistoryHeight = undefined;
		void savePanelSizes({ historyHeight: heightFromShare(share) });
	}

	/**
	 * The student pushes the handle past where it can go: up folds Files, then History; down opens
	 * History, then Files.
	 * @param edge - "smallest" (pushed up) or "largest" (pushed down)
	 * @returns true when a panel folded or opened
	 */
	function pushTerminalHandle(edge: 'smallest' | 'largest'): boolean {
		const newFoldedPanels =
			edge === 'smallest'
				? foldPanelAboveTerminal(foldedPanels)
				: openPanelAboveTerminal(foldedPanels);
		if (newFoldedPanels.length === foldedPanels.length) {
			return false;
		}
		expandState = null;
		onfoldchange(newFoldedPanels);
		// Screen readers hear what the push did (the handle's own value may not change).
		const isHistoryChanged =
			foldedPanels.includes('history') !== newFoldedPanels.includes('history');
		foldMessage = `${isHistoryChanged ? 'History' : 'Files'} ${edge === 'smallest' ? 'folded' : 'opened'}`;
		return true;
	}

	/** Goes back to the design's default History height (double-click on the handle). */
	function resetHistoryShare(): void {
		draggedHistoryHeight = undefined;
		void savePanelSizes({ historyHeight: null });
	}

	// Not reactive on purpose: only remembers whether Files was folded, to spot the moment it folds.
	// svelte-ignore state_referenced_locally
	let wasFilesFolded = foldedPanels.includes('files');

	// When Files folds, History first grows back to its comfortable height; the rest goes to the terminal.
	$effect(() => {
		const isFilesFolded = foldedPanels.includes('files');
		const savedHeight = $progress.historyHeight;
		if (
			isFilesFolded &&
			!wasFilesFolded &&
			savedHeight !== null &&
			savedHeight < defaultHistoryHeight
		) {
			void savePanelSizes({ historyHeight: defaultHistoryHeight });
		}
		wasFilesFolded = isFilesFolded;
	});

	/**
	 * Folds or unfolds one panel.
	 * @param panelId - the panel whose header was clicked
	 */
	function toggle(panelId: LessonPanelId): void {
		// A manual fold or unfold is a new layout: there is nothing to bring back any more.
		expandState = null;
		onfoldchange(togglePanel(foldedPanels, panelId));
	}

	/**
	 * Presses a panel's "only this" button: opens only that panel, or, pressed again, brings back
	 * the saved layout. The History height is restored too, and never overwritten.
	 * @param panelId - the panel whose "only this" button was clicked
	 */
	function showOnly(panelId: LessonPanelId): void {
		const current = { foldedPanels, historyHeight: $progress.historyHeight };
		const result = toggleOnlyPanel(current, expandState, panelId);
		expandState = result.expandState;
		onfoldchange(result.layout.foldedPanels);
		if (result.layout.historyHeight !== $progress.historyHeight) {
			void savePanelSizes({ historyHeight: result.layout.historyHeight });
		}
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
	<p class="sr-only" aria-live="polite">{foldMessage}</p>
	<FoldingPanel
		title="Files"
		summary={describeFilesSummary(snapshot)}
		isFolded={foldedPanels.includes('files')}
		ontoggle={() => toggle('files')}
		grow={null}
	>
		<div class="flex min-h-full flex-col">
			<FilesView {snapshot} lastCommandLine={session.lastCaption?.commandLine ?? null} />
			<CaptionBar caption={session.lastCaption} />
		</div>
	</FoldingPanel>
	<!-- History and Terminal share this area; it is measured for the panels' minimum heights. -->
	<div class="flex min-h-0 flex-1 flex-col gap-2" bind:clientHeight={splitAreaHeight}>
		<FoldingPanel
			title="History"
			summary={describeHistorySummary(snapshot)}
			isFolded={foldedPanels.includes('history')}
			ontoggle={() => toggle('history')}
			onshowonly={() => showOnly('history')}
			isExpanded={expandState?.expandedPanel === 'history'}
			grow={historyShare}
			isBodyScrollable={false}
		>
			<HistoryView {snapshot} />
		</FoldingPanel>
		<!-- Always on an open terminal: up folds Files then History, down opens them again. -->
		{#if showTerminalHandle}
			<ResizeHandle
				direction="rows"
				label="Resize the History and Terminal panels"
				hint="Drag up to fold Files, then History. Drag down to open them again. Double-click to reset."
				limits={historyLimits}
				isFixed={isHistoryFolded}
				onresize={showHistoryShare}
				onresizeend={saveHistoryShare}
				onreset={resetHistoryShare}
				onpushpastlimit={pushTerminalHandle}
			/>
		{/if}
		<FoldingPanel
			title="Terminal"
			summary={`~/practice/${practiceId}/project`}
			isFolded={foldedPanels.includes('terminal')}
			ontoggle={() => toggle('terminal')}
			onshowonly={() => showOnly('terminal')}
			isExpanded={expandState?.expandedPanel === 'terminal'}
			grow={100 - historyShare}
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
	</div>
</section>
