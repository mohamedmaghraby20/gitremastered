<!--
  ChallengesSection.svelte
  "Challenges that check themselves": an ink band with a sample challenge card, tilted like a paper
  docket, that straightens when you point at it. The counts come from the course content.
  Props: facts (the course numbers).
-->
<script lang="ts">
	import type { CourseFacts } from '$lib/course/course-facts';
	import { sampleChallengeGoals } from '$lib/site/landing-copy';

	let { facts }: { facts: CourseFacts } = $props();
</script>

<section class="band-outer" aria-labelledby="challenges-heading">
	<div class="band ink-band">
		<div class="page-column challenges">
			<div class="explanation">
				<h2 id="challenges-heading" class="display-section">
					Challenges that check <span class="solid-mark">themselves</span>
				</h2>
				<p class="lead">
					The app reads your practice repository after every command and ticks each goal as you meet
					it. Hints go one step at a time. The last one gives the exact commands.
				</p>
				<span class="counts">
					{facts.challengeCount} challenges · {facts.gitHubChallengeCount} on real GitHub
				</span>
			</div>
			<div class="docket">
				<div class="docket-header">
					<span>Challenge 3 · Hard</span><span class="faint">Branching</span>
				</div>
				<ul class="goals">
					{#each sampleChallengeGoals as goal (goal.goal)}
						<li class="goal">
							<span class={['box', { done: goal.isDone }]} aria-hidden="true"></span>
							<span class="goal-text">{goal.goal}</span>
							<span class={['state', { done: goal.isDone }]}>
								{goal.isDone ? 'done' : 'waiting'}
							</span>
						</li>
					{/each}
				</ul>
				<div class="docket-footer"><span>Hint 1 of 3</span><span>Checked live</span></div>
			</div>
		</div>
	</div>
</section>

<style>
	.ink-band {
		background: var(--band-ink);
		color: var(--on-band-ink);
	}

	.challenges {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: var(--space-16);
		align-items: center;
		padding-block: var(--space-section);
	}

	.explanation {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.solid-mark {
		padding: 0 var(--space-2);
		border-radius: var(--radius-large);
		background: var(--highlight);
		color: var(--on-highlight);
	}

	.lead {
		margin: 0;
		font-family: var(--type-lesson-family);
		font-size: var(--type-lesson-size);
		line-height: var(--type-lesson-line-height);
		opacity: 0.85;
	}

	.counts {
		font-family: var(--type-label-mono-family);
		font-size: var(--type-caption-size);
		opacity: 0.75;
	}

	/* The docket stays paper-light in both themes. */
	.docket {
		padding: var(--space-6);
		border-radius: var(--radius-card);
		background: var(--terminal-ink);
		color: var(--terminal-bg);
		box-shadow: var(--shadow-window);
		transform: rotate(-2deg);
		font-family: var(--type-label-mono-family);
		font-size: var(--type-caption-size);
		line-height: var(--type-small-line-height);
		transition:
			transform 400ms ease-out,
			box-shadow 400ms ease-out;
	}

	.docket:hover {
		transform: rotate(0deg) translateY(-6px);
	}

	.docket-header,
	.docket-footer {
		display: flex;
		justify-content: space-between;
	}

	.docket-header {
		padding-bottom: var(--space-3);
		border-bottom: 1.5px dashed var(--border-strong);
	}

	.docket-footer {
		padding-top: var(--space-3);
		opacity: 0.6;
	}

	.faint {
		opacity: 0.6;
	}

	.goals {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.goal {
		display: grid;
		grid-template-columns: 26px minmax(0, 1fr) auto;
		gap: var(--space-2);
		padding: var(--space-3) 0;
		border-bottom: 1px solid color-mix(in srgb, var(--terminal-bg) 10%, transparent);
	}

	.box {
		width: 18px;
		height: 18px;
		box-sizing: border-box;
		margin-top: 1px;
		border: 1.5px solid var(--terminal-bg);
		border-radius: var(--radius-medium);
	}

	.box.done {
		background: var(--highlight);
	}

	.goal-text {
		font-family: var(--type-body-family);
		font-size: var(--type-body-small-size);
	}

	.state {
		opacity: 0.6;
	}

	.state.done {
		opacity: 1;
		font-weight: 600;
	}

	@media (max-width: 900px) {
		.challenges {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-8);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.docket {
			transition: none;
		}
	}

	/* Small phones: a gentler tilt and less padding, so the card fits the screen. */
	@media (max-width: 480px) {
		.docket {
			padding: var(--space-4);
			transform: rotate(-1deg);
		}
	}
</style>
