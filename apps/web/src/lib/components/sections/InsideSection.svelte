<!--
  InsideSection.svelte
  "What's inside the app": a dark band with six feature cards and three big course numbers.
  The numbers come from the course content at build time.
  Props: facts (the course numbers).
-->
<script lang="ts">
	import type { CourseFacts } from '$lib/course/course-facts';
	import { fillFeatureText, insideFeatures } from '$lib/site/landing-copy';

	let { facts }: { facts: CourseFacts } = $props();

	let features = $derived(
		insideFeatures.map((feature) => ({
			...feature,
			text: fillFeatureText(feature.text, facts)
		}))
	);

	let bigNumbers = $derived([
		{ value: facts.lessonCount, label: `lessons in ${facts.moduleCount} modules`, isYellow: true },
		{ value: facts.challengeCount, label: 'challenges', isYellow: false },
		{ value: facts.quizQuestionCount, label: 'quiz questions', isYellow: false }
	]);
</script>

<section id="inside" class="band-outer" aria-labelledby="inside-heading">
	<div class="band inside-band on-dark-panel">
		<div class="page-column inside">
			<h2 id="inside-heading" class="display-section heading">
				What's inside the app, <span class="quiet">in one window</span>
			</h2>
			<div class="features">
				{#each features as feature (feature.title)}
					<div class="feature">
						<span class="tag">{feature.tag}</span>
						<h3 class="feature-title">{feature.title}</h3>
						<p class="feature-text">{feature.text}</p>
					</div>
				{/each}
			</div>
			<div class="numbers">
				{#each bigNumbers as number (number.label)}
					<div class="number">
						<span class="display-number" class:yellow={number.isYellow}>{number.value}</span>
						<span class="number-label">{number.label}</span>
					</div>
				{/each}
			</div>
		</div>
	</div>
</section>

<style>
	.inside-band {
		background: var(--terminal-bg);
		color: var(--terminal-ink);
	}

	.inside {
		display: flex;
		flex-direction: column;
		gap: var(--space-12);
		padding-block: var(--space-section);
	}

	.heading {
		max-width: var(--measure-section);
	}

	.quiet {
		color: var(--terminal-muted);
	}

	.features {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-4);
	}

	.feature {
		min-height: 150px;
		box-sizing: border-box;
		padding: var(--space-6);
		border-radius: var(--radius-card);
		border: 1.5px dashed color-mix(in srgb, var(--terminal-muted) 40%, transparent);
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		transition:
			border-color 300ms ease-out,
			transform 300ms ease-out;
	}

	.feature:hover {
		border-style: solid;
		border-color: var(--terminal-prompt);
		transform: translateY(-4px);
	}

	.tag {
		font-family: var(--type-label-mono-family);
		font-size: var(--type-label-mono-size);
		color: var(--terminal-prompt);
	}

	.feature-title {
		margin: 0;
		font-family: var(--type-h3-family);
		font-size: var(--type-card-title-size);
		font-weight: var(--type-h3-weight);
	}

	.feature-text {
		margin: 0;
		font-size: var(--type-body-small-size);
		line-height: var(--type-body-small-line-height);
		color: var(--terminal-muted);
	}

	.numbers {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-4);
		padding-top: var(--space-8);
		border-top: 1.5px dashed color-mix(in srgb, var(--terminal-muted) 40%, transparent);
	}

	.number {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-1);
		text-align: center;
	}

	.yellow {
		color: var(--terminal-prompt);
	}

	.number-label {
		font-size: var(--type-body-small-size);
		color: var(--terminal-muted);
	}

	@media (max-width: 900px) {
		.features,
		.numbers {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.feature:hover {
			transform: none;
		}
	}
</style>
