<!--
  CommitStation.svelte
  One station on the history map (a Svelte Flow node), kept small (docs/DESIGN.md "Commits"):
  the labels above (RefLabels: HEAD as text, branch, remote and tag labels), a 10px ring, and
  the 7-character hash below. HEAD's commit gets a filled ring and a soft halo. The commit
  message shows in a small card on hover and on keyboard focus; the pointer can move onto the
  card, and Esc hides it. Screen readers hear everything in one label: hash, message, HEAD,
  branches, tags, remotes and "no branch".

  Two kinds of station have a faded, dashed ring (the text stays at full strength):
  - the "next commit" station, for the commit you have not made yet;
  - a commit no branch reaches any more (after an amend or a reset), marked "no branch".

  Off HEAD's row, rings use the second branch's grey, like the dotted track they sit on.
  The label area and the ring have fixed heights, so every ring in a row sits at the same
  height and the track between them stays straight.

  Input (from Svelte Flow): data, the station's StationData plus isOnHeadRow.
-->
<script lang="ts">
	import { Handle, Position, type NodeProps } from '@xyflow/svelte';
	import type { StationData } from '$lib/visualizer/history-layout';
	import RefLabels from './RefLabels.svelte';

	let { data }: NodeProps = $props();

	const station = $derived(data as StationData & { isOnHeadRow?: boolean });
	const isFaded = $derived(station.isNextCommit || station.isUnreachable);

	/** True after Esc, until the pointer or focus leaves: the message card stays hidden. */
	let isMessageDismissed = $state(false);
	const ringColor = $derived(
		station.isOnHeadRow === false ? 'border-git-branch-alt' : 'border-git-branch'
	);
	const description = $derived(describeStation(station));

	/**
	 * Builds the station's screen-reader label from everything it shows, because role=img hides
	 * the labels inside it.
	 * @param shown - the station's data
	 * @returns e.g. "dfeb9e0: Add bread recipe. HEAD → main. Branches: feature. Tag v1."
	 */
	function describeStation(shown: StationData): string {
		if (shown.isNextCommit) {
			return 'Your next commit appears here';
		}
		const headBranch =
			shown.headBranchName ?? (shown.branchNames.length === 1 ? shown.branchNames[0] : null);
		const isHeadOnBranch = shown.isHead && !shown.isHeadDetached;
		const otherBranches = shown.branchNames.filter(
			(branchName) => !isHeadOnBranch || branchName !== headBranch
		);
		const parts = [`${shown.shortId}: ${shown.message}.`];
		if (shown.isHead) {
			const headText = headBranch === null ? 'HEAD.' : `HEAD → ${headBranch}.`;
			parts.push(shown.isHeadDetached ? 'HEAD (detached).' : headText);
		}
		if (otherBranches.length > 0) {
			parts.push(`Branches: ${otherBranches.join(', ')}.`);
		}
		for (const tagName of shown.tagNames) {
			parts.push(`Tag ${tagName}.`);
		}
		for (const remoteBranchName of shown.remoteBranchNames) {
			parts.push(`Remote ${remoteBranchName}.`);
		}
		if (shown.isUnreachable) {
			parts.push('No branch reaches this commit.');
		}
		return parts.join(' ');
	}

	/**
	 * Hides the message card with Esc (WCAG 1.4.13: extra content can be dismissed).
	 * @param keyEvent - a key press on the station
	 */
	function handleKeydown(keyEvent: KeyboardEvent): void {
		if (keyEvent.key === 'Escape') {
			isMessageDismissed = true;
		}
	}

	/** Lets the card show again once the pointer or focus has left the station. */
	function allowMessageAgain(): void {
		isMessageDismissed = false;
	}
</script>

<!-- Focusable on purpose: keyboard users reach each commit and see its message (docs/DESIGN.md
     "Commits": message on hover and focus), even though the station does nothing when pressed.
     Its key and pointer listeners only hide or re-allow the message card (Esc). -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
	class={[
		'station relative flex w-19 flex-col items-center text-center',
		isMessageDismissed && 'message-dismissed'
	]}
	data-testid="commit-station"
	data-unreachable={station.isUnreachable}
	tabindex="0"
	role="img"
	aria-label={description}
	onkeydown={handleKeydown}
	onpointerleave={allowMessageAgain}
	onblur={allowMessageAgain}
>
	<!-- The labels sit above the commit. They fill the area from the bottom up, so the ring
	     below never moves. -->
	<div
		class="flex h-8 flex-wrap content-end justify-center gap-0.5 pb-1"
		data-testid="station-labels"
	>
		<RefLabels
			isHead={station.isHead}
			isHeadDetached={station.isHeadDetached}
			headBranchName={station.headBranchName}
			branchNames={station.branchNames}
			remoteBranchNames={station.remoteBranchNames}
			tagNames={station.tagNames}
		/>
	</div>
	<span
		class={[
			'relative size-2.5 rounded-full border-2',
			isFaded ? 'border-dashed bg-surface opacity-60' : ringColor,
			isFaded && 'border-git-branch',
			station.isHead ? 'head-ring bg-git-branch' : 'bg-surface'
		]}
		aria-hidden="true"
		data-testid="station-ring"
	>
		<!-- Invisible connection points inside the ring: tracks enter left and leave right. -->
		<Handle type="target" position={Position.Left} class="opacity-0" isConnectable={false} />
		<Handle type="source" position={Position.Right} class="opacity-0" isConnectable={false} />
	</span>
	{#if station.isNextCommit}
		<span class="type-label-mono-small mt-1 text-ink-faint">next</span>
	{:else}
		<span class="type-label-mono-small mt-1 text-ink-faint">
			{station.shortId}{#if station.isUnreachable}<span
					title="No branch reaches this commit any more"
				>
					· no branch
				</span>{/if}
		</span>
		<span class="station-message type-label-mono-small" aria-hidden="true">{station.message}</span>
	{/if}
</div>

<style>
	/* HEAD's commit: a soft highlighter halo around the filled ring (highlight-soft, so yellow
	   keeps meaning "staged" on the lesson screen). */
	.head-ring {
		box-shadow: 0 0 0 var(--space-1) var(--highlight-soft);
	}

	/* The commit message card: hidden until the station is hovered or focused. */
	.station-message {
		position: absolute;
		top: 100%;
		left: 50%;
		z-index: 10;
		max-width: calc(var(--space-16) * 3);
		width: max-content;
		padding: var(--space-1) var(--space-2);
		border: 1px solid var(--border);
		border-radius: var(--radius-small);
		background: var(--surface);
		box-shadow: var(--shadow-floating);
		color: var(--ink);
		opacity: 0;
		visibility: hidden;
		transform: translate(-50%, var(--space-1));
		transition:
			opacity var(--duration-fast) ease-out,
			transform var(--duration-fast) ease-out,
			visibility var(--duration-fast);
	}

	/* Shown while the station (or the card itself, which is inside it) is hovered or focused. */
	.station:hover .station-message,
	.station:focus-visible .station-message {
		opacity: 1;
		visibility: visible;
		transform: translate(-50%, 0);
	}

	.station.message-dismissed .station-message {
		visibility: hidden;
		opacity: 0;
	}

	.station:focus-visible {
		outline: 2px solid var(--primary);
		outline-offset: 2px;
		border-radius: var(--radius-small);
	}
</style>
