<!--
  LessonLayersSection.svelte
  "Read it once. Then go deeper.": a dark card whose tabs switch between a lesson's three layers,
  beside the text and three things the lesson screen does for you.
-->
<script lang="ts">
	import TabList from './TabList.svelte';
	import { lessonLayers } from '$lib/site/landing-copy';

	let selected = $state(0);

	const lessonHelpers = [
		'Try in terminal types the command for you',
		'Hover a term to see its glossary card',
		'Reading mode gives the text the whole window'
	];
</script>

<section class="page-column layers-section" aria-labelledby="layers-heading">
	<div class="explanation">
		<h2 id="layers-heading" class="display-section">
			Read it once. <span class="heading-quiet">Then go deeper.</span>
		</h2>
		<p class="lead">
			Must know gets you going. Under the hood shows what Git did. Advanced is there when you want
			it. Every lesson links to the Pro Git section it follows.
		</p>
		<ul class="helpers">
			{#each lessonHelpers as helper (helper)}
				<li><span class="square" aria-hidden="true"></span>{helper}</li>
			{/each}
		</ul>
	</div>
	<div class="layers-card on-dark-panel">
		<TabList label="Lesson layers" count={lessonLayers.length} bind:selected idPrefix="layers">
			{#snippet tab(index: number, isSelected: boolean)}
				<span class={['layer-tab', { selected: isSelected }]}>{lessonLayers[index].tab}</span>
			{/snippet}
		</TabList>
		<!-- tabindex: the panel has nothing focusable inside, so it takes focus itself (ARIA tabs pattern). -->
		<div
			id="layers-panel"
			role="tabpanel"
			tabindex="0"
			aria-labelledby={`layers-tab-${selected}`}
			class="page"
		>
			<span class="source">Status, stage, commit · Pro Git 2.2</span>
			<p class="layer-text">{lessonLayers[selected].text}</p>
		</div>
	</div>
</section>

<style>
	.layers-section {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		gap: var(--space-16);
		align-items: center;
		padding-bottom: var(--space-section);
	}

	/* Shown first, although the heading comes first in the page for screen readers. */
	.layers-card {
		order: -1;
		padding: var(--space-3);
		border-radius: var(--radius-card);
		background: var(--terminal-bg);
		box-shadow: var(--shadow-window);
	}

	.layer-tab {
		display: block;
		padding: var(--space-3) var(--space-3);
		margin: var(--space-2) 0 0;
		border-radius: var(--radius-control);
		font-family: var(--type-button-family);
		font-size: var(--type-caption-size);
		font-weight: var(--type-button-weight);
		text-align: center;
		color: var(--terminal-muted);
		transition:
			background-color var(--duration-base) ease-out,
			color var(--duration-base) ease-out;
	}

	.layer-tab:hover {
		color: var(--terminal-ink);
	}

	.layer-tab.selected {
		background: var(--highlight);
		color: var(--on-highlight);
	}

	/* The lesson page stays paper-light in both themes. */
	.page {
		margin-top: var(--space-2);
		min-height: 190px;
		box-sizing: border-box;
		padding: var(--space-7);
		border-radius: var(--radius-control);
		background: var(--terminal-ink);
		color: var(--terminal-bg);
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.source {
		font-family: var(--type-label-mono-family);
		font-size: var(--type-label-mono-size);
		opacity: 0.7;
	}

	.layer-text {
		margin: 0;
		font-family: var(--type-lede-family);
		font-size: var(--type-lede-size);
		line-height: var(--type-lede-line-height);
	}

	.explanation {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.lead {
		margin: 0;
		font-family: var(--type-lesson-family);
		font-size: var(--type-lesson-size);
		line-height: var(--type-lesson-line-height);
		color: var(--ink-muted);
	}

	.helpers {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		font-size: var(--type-body-small-size);
	}

	.helpers li {
		display: flex;
		align-items: center;
		gap: var(--space-3);
	}

	.square {
		width: 18px;
		height: 18px;
		flex-shrink: 0;
		border-radius: var(--radius-medium);
		background: var(--highlight);
	}

	@media (max-width: 900px) {
		.layers-section {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-8);
		}
	}

	/* Small phones: the three tab names stay on one line each. */
	@media (max-width: 480px) {
		.layer-tab {
			padding: var(--space-2) var(--space-1);
			font-size: var(--type-label-mono-size);
			white-space: nowrap;
		}

		.page {
			padding: var(--space-4);
		}
	}
</style>
