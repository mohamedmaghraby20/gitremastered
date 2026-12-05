<!--
  LearnerQuotesSection.svelte
  "What learners say": GitHub stars and real quotes. Built now, shown only when showLearnerQuotes in
  landing-copy.ts is turned on. Only real quotes from real people, with their permission.
-->
<script lang="ts">
	import { repositoryUrl } from '$lib/site/links';

	// Fill these in before turning the section on. Never invent a quote.
	const quotes: { quote: string; name: string; role: string }[] = [];
</script>

<section class="page-column quotes-section" aria-labelledby="quotes-heading">
	<h2 id="quotes-heading" class="display-section">What learners say</h2>
	<div class="quotes">
		<a class="stars draft" href={repositoryUrl}>Star the project on GitHub</a>
		{#each quotes as quote (quote.name)}
			<figure class="quote draft">
				<blockquote>{quote.quote}</blockquote>
				<figcaption>{quote.name}, {quote.role}</figcaption>
			</figure>
		{/each}
	</div>
</section>

<style>
	.quotes-section {
		display: flex;
		flex-direction: column;
		gap: var(--space-8);
		padding-bottom: var(--space-section);
	}

	.quotes {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
		gap: var(--space-4);
	}

	.stars,
	.quote {
		margin: 0;
		padding: var(--space-6);
		border-radius: var(--radius-card);
		background: var(--surface);
		color: var(--ink);
	}

	blockquote {
		margin: 0 0 var(--space-3);
		font-family: var(--type-lesson-family);
		font-size: var(--type-lesson-size);
		line-height: var(--type-lesson-line-height);
	}

	figcaption {
		font-size: var(--type-caption-size);
		color: var(--ink-muted);
	}
</style>
