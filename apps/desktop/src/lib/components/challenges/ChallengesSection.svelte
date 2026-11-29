<!--
  ChallengesSection.svelte
  The lesson's "Challenges" part, before the quiz: three or more real jobs from easy to hard,
  one tab each ("1 · Easy"). Picking a tab starts that challenge, which rebuilds the practice
  project in its starting state. The tab panel shows the active challenge's title, brief, goals
  (they tick as the repository changes) and its Check / Reset / Hint actions.

  Inputs: challenges (the lesson's, easy to hard), activeChallengeId, finishedChallengeIds,
          snapshot (live repo state or null), onstart (start a challenge by ID),
          onreset (rebuild the practice folder), oncomplete (the active challenge is done),
          gitHubWatch (a GitHub challenge's view of GitHub, or null), needsGitHubConsent,
          onGitHubConsent (the student accepted the consent screen).
-->
<script lang="ts">
	import type { Challenge } from '@gitremastered/course-engine/types/challenge';
	import type { RepoSnapshot } from '@gitremastered/course-engine/types/repo-snapshot';
	import type { GitHubWatch } from '$lib/practice/github-watch.svelte';
	import PartHeading from '$lib/components/lesson-reader/PartHeading.svelte';
	import ChallengePanel from '$lib/components/challenges/ChallengePanel.svelte';
	import ChallengeTabs from './ChallengeTabs.svelte';

	let {
		challenges,
		activeChallengeId,
		finishedChallengeIds,
		snapshot,
		onstart,
		onreset,
		oncomplete,
		gitHubWatch = null,
		needsGitHubConsent = false,
		onGitHubConsent = async () => {}
	}: {
		challenges: Challenge[];
		activeChallengeId: string;
		finishedChallengeIds: string[];
		snapshot: RepoSnapshot | null;
		onstart: (challengeId: string) => void;
		onreset: () => Promise<void>;
		oncomplete: (challengeId: string) => void;
		gitHubWatch?: GitHubWatch | null;
		needsGitHubConsent?: boolean;
		onGitHubConsent?: () => Promise<void>;
	} = $props();

	const activeIndex = $derived(
		Math.max(
			0,
			challenges.findIndex((challenge) => challenge.id === activeChallengeId)
		)
	);
	const activeChallenge = $derived(challenges[activeIndex]);

	/**
	 * Builds the active panel's heading, e.g. "Challenge 2 · Medium".
	 * @returns the heading text
	 */
	function describeActiveChallenge(): string {
		const level = activeChallenge.level;
		return `Challenge ${activeIndex + 1} · ${level.charAt(0).toUpperCase()}${level.slice(1)}`;
	}

	/** Reports the active challenge as done. */
	function completeActiveChallenge(): void {
		oncomplete(activeChallenge.id);
	}
</script>

<section aria-labelledby="challenges-heading" class="flex flex-col gap-3">
	<PartHeading
		headingId="challenges-heading"
		title="Challenges"
		description="Real jobs to do in the terminal, from easy to hard. Pick any tab: picking it sets up the practice project for that challenge."
	/>
	<ChallengeTabs
		{challenges}
		activeChallengeId={activeChallenge.id}
		{finishedChallengeIds}
		panelId="challenge-panel"
		onselect={onstart}
	/>
	<div
		role="tabpanel"
		id="challenge-panel"
		aria-labelledby={`challenge-tab-${activeChallenge.id}`}
		class="flex flex-col gap-3"
	>
		<h3 class="type-h3 m-0">{activeChallenge.title}</h3>
		{#key activeChallenge.id}
			<ChallengePanel
				challenge={activeChallenge}
				heading={describeActiveChallenge()}
				{snapshot}
				onReset={onreset}
				onComplete={completeActiveChallenge}
				{gitHubWatch}
				{needsGitHubConsent}
				{onGitHubConsent}
			/>
		{/key}
	</div>
</section>
