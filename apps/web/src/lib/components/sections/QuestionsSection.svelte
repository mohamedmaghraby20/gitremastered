<!--
  QuestionsSection.svelte
  Questions people ask before downloading, each one opening to its answer.
  Built on <details>, so it opens with a click or the keyboard and reads fine with JavaScript off.
  The same words feed the FAQ structured data (search-data.ts).
-->
<script lang="ts">
	import { frequentQuestions } from '$lib/site/landing-copy';
</script>

<section id="questions" class="page-column questions-section" aria-labelledby="questions-heading">
	<h2 id="questions-heading" class="display-section heading">Questions</h2>
	<div class="questions">
		{#each frequentQuestions as item (item.question)}
			<details class="question">
				<summary>
					<!-- A span, not a heading: a heading inside <summary> can hide the open or closed state from screen readers. -->
					<span class="question-text">{item.question}</span>
					<span class="sign" aria-hidden="true"></span>
				</summary>
				<p class="answer">{item.answer}</p>
			</details>
		{/each}
	</div>
</section>

<style>
	.questions-section {
		padding-bottom: var(--space-section);
	}

	.heading {
		padding-bottom: var(--space-6);
		border-bottom: 1.5px dashed var(--border-strong);
	}

	.question {
		border-bottom: 1.5px dashed var(--border-strong);
	}

	summary {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-4);
		padding: var(--space-6) var(--space-4);
		border-radius: var(--radius-card);
		cursor: pointer;
		list-style: none;
		transition: background-color var(--duration-base) ease-out;
	}

	/* Hides Safari's built-in triangle; the plus sign replaces it. */
	summary::-webkit-details-marker {
		display: none;
	}

	summary:hover {
		background: var(--surface);
	}

	.question-text {
		margin: 0;
		font-family: var(--type-h2-family);
		font-size: var(--type-h3-size);
		line-height: var(--type-h3-line-height);
		font-weight: var(--type-h2-weight);
		color: var(--ink);
	}

	/* A plus drawn with two bars; the upright bar turns flat when the answer is open. */
	.sign {
		position: relative;
		flex-shrink: 0;
		width: var(--space-4);
		height: var(--space-4);
	}

	.sign::before,
	.sign::after {
		content: '';
		position: absolute;
		inset: 50% 0 auto;
		height: 2px;
		margin-top: -1px;
		border-radius: var(--radius-pill);
		background: var(--ink);
		transition: transform var(--duration-base) ease-out;
	}

	.sign::after {
		transform: rotate(90deg);
	}

	.question[open] .sign::after {
		transform: rotate(0deg);
	}

	.answer {
		margin: 0;
		max-width: var(--measure-section);
		padding: 0 var(--space-4) var(--space-6);
		font-family: var(--type-lesson-family);
		font-size: var(--type-lesson-size);
		line-height: var(--type-lesson-line-height);
		color: var(--ink-muted);
	}
</style>
