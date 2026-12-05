<!--
  LessonMovesSection.svelte
  "Every lesson, in four moves": numbered rows, each with a bar that fills one more segment,
  in the colors a change takes on its way into Git (draft, terminal, highlighted, inked).
-->
<script lang="ts">
	import { lessonMoves } from '$lib/site/landing-copy';

	const segmentColors = [
		'var(--border-strong)',
		'var(--terminal-bg)',
		'var(--highlight)',
		'var(--ink)'
	];
</script>

<section class="page-column moves-section" aria-labelledby="moves-heading">
	<div class="moves-header">
		<h2 id="moves-heading" class="display-section">
			Every lesson, <span class="mark">in four moves</span>
		</h2>
		<span class="moves-note">Pro Git, section by section</span>
	</div>
	<ol class="moves">
		{#each lessonMoves as move, moveIndex (move.title)}
			<li class="move">
				<span class="move-number">{String(moveIndex + 1).padStart(2, '0')}</span>
				<h3 class="move-title">{move.title}</h3>
				<p class="move-text">{move.text}</p>
				<span class="bar" aria-hidden="true">
					{#each segmentColors as color, segmentIndex (segmentIndex)}
						<span
							class="segment"
							class:filled={segmentIndex <= moveIndex}
							style:--segment-color={color}
						></span>
					{/each}
				</span>
			</li>
		{/each}
	</ol>
</section>

<style>
	.moves-section {
		padding-bottom: var(--space-section);
	}

	.moves-header {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-end;
		gap: var(--space-4);
		padding-bottom: var(--space-6);
		border-bottom: 1.5px dashed var(--border-strong);
	}

	.moves-note {
		font-family: var(--type-label-mono-family);
		font-size: var(--type-caption-size);
		color: var(--ink-faint);
	}

	.moves {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.move {
		display: grid;
		grid-template-columns: 80px minmax(0, 1fr) minmax(0, 1.2fr) 280px;
		gap: var(--space-6);
		align-items: center;
		padding: var(--space-7) var(--space-4);
		border-bottom: 1.5px dashed var(--border-strong);
		border-radius: var(--radius-card);
		transition: background-color var(--duration-base) ease-out;
	}

	.move:hover {
		background: var(--surface);
	}

	.move-number {
		font-family: var(--type-display-section-family);
		font-size: var(--type-step-number-size);
		font-weight: 500;
		color: var(--border-strong);
	}

	.move-title {
		margin: 0;
		font-family: var(--type-h2-family);
		font-size: var(--type-step-title-size);
		font-weight: var(--type-h2-weight);
	}

	.move-text {
		margin: 0;
		font-size: var(--type-body-size);
		color: var(--ink-muted);
	}

	.bar {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--space-2);
	}

	.segment {
		height: 12px;
		box-sizing: border-box;
		border-radius: var(--radius-pill);
		border: 1.5px dashed var(--border-strong);
	}

	.segment.filled {
		border: 0;
		background: var(--segment-color);
	}

	@media (max-width: 900px) {
		.move {
			grid-template-columns: var(--space-12) minmax(0, 1fr);
		}

		.move-text,
		.bar {
			grid-column: 2;
		}
	}
</style>
