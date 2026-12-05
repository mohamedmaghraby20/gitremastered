<!--
  +page.svelte (landing page)
  Puts the sections in order. Each section is its own component in $lib/components.
-->
<script lang="ts">
	import SiteNav from '$lib/components/layout/SiteNav.svelte';
	import SiteFooter from '$lib/components/layout/SiteFooter.svelte';
	import PageHead from '$lib/components/layout/PageHead.svelte';
	import HeroSection from '$lib/components/hero/HeroSection.svelte';
	import StatementSection from '$lib/components/sections/StatementSection.svelte';
	import LessonMovesSection from '$lib/components/sections/LessonMovesSection.svelte';
	import InsideSection from '$lib/components/sections/InsideSection.svelte';
	import LearnerGroupsSection from '$lib/components/sections/LearnerGroupsSection.svelte';
	import LessonLayersSection from '$lib/components/sections/LessonLayersSection.svelte';
	import ChallengesSection from '$lib/components/sections/ChallengesSection.svelte';
	import CourseSection from '$lib/components/course/CourseSection.svelte';
	import OpenSourceSection from '$lib/components/sections/OpenSourceSection.svelte';
	import LearnerQuotesSection from '$lib/components/sections/LearnerQuotesSection.svelte';
	import QuestionsSection from '$lib/components/sections/QuestionsSection.svelte';
	import ClosingSection from '$lib/components/sections/ClosingSection.svelte';
	import { showLearnerQuotes } from '$lib/site/landing-copy';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<PageHead facts={data.facts} />
<a class="skip-link" href="#main">Skip to content</a>
<SiteNav />
<main id="main">
	<HeroSection />
	<StatementSection />
	<LessonMovesSection />
	<InsideSection facts={data.facts} />
	<LearnerGroupsSection modules={data.facts.modules} />
	<LessonLayersSection />
	<ChallengesSection facts={data.facts} />
	<CourseSection modules={data.facts.modules} lessonCount={data.facts.lessonCount} />
	<OpenSourceSection />
	{#if showLearnerQuotes}
		<LearnerQuotesSection />
	{/if}
	<QuestionsSection />
	<ClosingSection />
</main>
<SiteFooter />

<style>
	/* Hidden until a keyboard user tabs to it, then shown at the top left. */
	.skip-link {
		position: absolute;
		left: var(--space-4);
		top: calc(-1 * var(--space-16));
		z-index: 10;
		padding: var(--space-2) var(--space-4);
		border-radius: var(--radius-control);
		background: var(--primary);
		color: var(--on-primary);
	}

	.skip-link:focus {
		top: var(--space-4);
	}
</style>
