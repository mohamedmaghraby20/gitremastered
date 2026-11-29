<!--
  ChallengeTabs.svelte
  One tab per challenge, labeled with its number and level ("1 · Easy"), styled like the lesson
  layer tabs: a 2px primary underline on the selected tab. Follows the WAI-ARIA tabs pattern with
  manual activation: the arrow keys (plus Home / End) only move focus, and Enter or Space (or a
  click) picks the tab. Picking a tab starts that challenge, which rebuilds the practice folder,
  so it must never happen just by arrowing past a tab.
  Each tab shows its state with a small station dot plus a word for screen readers: an ink dot
  for "done", a highlight dot with an ink ring for "in progress" (the selected challenge).

  Inputs:  challenges (easy to hard), activeChallengeId, finishedChallengeIds,
           panelId (the id of the tab panel every tab controls),
           onselect (called with a challenge ID when the student picks another tab).
  Output:  a role="tablist" with one role="tab" button per challenge.
-->
<script lang="ts">
	import type { Challenge } from '@gitremastered/course-engine/types/challenge';

	let {
		challenges,
		activeChallengeId,
		finishedChallengeIds,
		panelId,
		onselect
	}: {
		challenges: Challenge[];
		activeChallengeId: string;
		finishedChallengeIds: string[];
		panelId: string;
		onselect: (challengeId: string) => void;
	} = $props();

	let tabButtons: HTMLButtonElement[] = $state([]);

	/**
	 * Builds a tab's visible label, e.g. "1 · Easy".
	 * @param challenge - the challenge the tab stands for
	 * @param index - its position in the list, from 0
	 * @returns the label text
	 */
	function describeTab(challenge: Challenge, index: number): string {
		const level = challenge.level.charAt(0).toUpperCase() + challenge.level.slice(1);
		return `${index + 1} · ${level}`;
	}

	/**
	 * Picks the tab an arrow key leads to, wrapping around at both ends.
	 * @param key - the pressed key's name
	 * @param currentIndex - the focused tab's position
	 * @returns the new position, or null for keys the tabs ignore
	 */
	function findTargetIndex(key: string, currentIndex: number): number | null {
		const lastIndex = challenges.length - 1;
		if (key === 'ArrowRight') {
			return currentIndex === lastIndex ? 0 : currentIndex + 1;
		}
		if (key === 'ArrowLeft') {
			return currentIndex === 0 ? lastIndex : currentIndex - 1;
		}
		if (key === 'Home') {
			return 0;
		}
		if (key === 'End') {
			return lastIndex;
		}
		return null;
	}

	/**
	 * Moves focus to another tab with the arrow keys, without picking it.
	 * @param keyEvent - the key press on a tab
	 * @param currentIndex - the position of the tab that had focus
	 */
	function handleKeydown(keyEvent: KeyboardEvent, currentIndex: number): void {
		const targetIndex = findTargetIndex(keyEvent.key, currentIndex);
		if (targetIndex === null) {
			return;
		}
		keyEvent.preventDefault();
		tabButtons[targetIndex]?.focus();
	}

	/**
	 * Picks a tab: starts its challenge unless it already is the active one.
	 * @param challengeId - the picked challenge
	 */
	function pickTab(challengeId: string): void {
		if (challengeId !== activeChallengeId) {
			onselect(challengeId);
		}
	}
</script>

<div role="tablist" aria-label="Challenges" class="flex flex-wrap gap-6 border-b">
	{#each challenges as challenge, index (challenge.id)}
		{@const isActive = challenge.id === activeChallengeId}
		{@const isDone = finishedChallengeIds.includes(challenge.id)}
		<button
			bind:this={tabButtons[index]}
			type="button"
			role="tab"
			id={`challenge-tab-${challenge.id}`}
			data-challenge-id={challenge.id}
			aria-selected={isActive}
			aria-controls={panelId}
			title={challenge.title}
			tabindex={isActive ? 0 : -1}
			onclick={() => pickTab(challenge.id)}
			onkeydown={(keyEvent) => handleKeydown(keyEvent, index)}
			class={[
				'type-button -mb-px flex cursor-pointer items-center gap-2 border-b-2 bg-transparent py-2.5',
				isActive ? 'border-primary text-ink' : 'border-transparent text-ink-muted hover:text-ink'
			]}
		>
			{describeTab(challenge, index)}
			{#if isActive}
				<span aria-hidden="true" class="size-2.5 shrink-0 rounded-full bg-highlight ring-2 ring-ink"
				></span>
				<span class="sr-only">, in progress</span>
			{:else if isDone}
				<span aria-hidden="true" class="size-2 shrink-0 rounded-full bg-ink"></span>
				<span class="sr-only">, done</span>
			{/if}
		</button>
	{/each}
</div>
