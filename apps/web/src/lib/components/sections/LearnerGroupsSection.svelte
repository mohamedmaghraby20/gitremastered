<!--
  LearnerGroupsSection.svelte
  "Start where you are": tabs for three kinds of learner beside a card that lists the modules
  each one should start with. Module names and lesson counts come from the course content.
  Props: modules (the Pro path's modules).
-->
<script lang="ts">
	import TabList from './TabList.svelte';
	import type { ModuleFact } from '$lib/course/course-facts';
	import { learnerGroups } from '$lib/site/landing-copy';

	let { modules }: { modules: ModuleFact[] } = $props();

	let selected = $state(0);

	let group = $derived(learnerGroups[selected]);
	let groupModules = $derived(
		group.moduleIds.map((moduleId) => {
			const index = modules.findIndex((module) => module.id === moduleId);
			return { number: String(index + 1).padStart(2, '0'), ...modules[index] };
		})
	);
	let groupLessonCount = $derived(
		groupModules.reduce((total, module) => total + module.lessonCount, 0)
	);
</script>

<section id="who" class="page-column who" aria-labelledby="who-heading">
	<h2 id="who-heading" class="display-section heading">
		Start where you <span class="mark">are</span>
	</h2>
	<div class="layout">
		<TabList
			label="Who it's for"
			count={learnerGroups.length}
			bind:selected
			idPrefix="who"
			vertical
		>
			{#snippet tab(index: number, isSelected: boolean)}
				<span class={['group-tab', { selected: isSelected }]}>
					<span class="group-name">{learnerGroups[index].who}</span>
					<span class="group-hint">{learnerGroups[index].hint}</span>
				</span>
			{/snippet}
		</TabList>
		<div id="who-panel" role="tabpanel" aria-labelledby={`who-tab-${selected}`} class="panel">
			<div class="pitch">
				<span class="lesson-total">{groupLessonCount} lessons</span>
				<p class="pitch-text">{group.pitch}</p>
				<a class="course-link" href="#course">See these modules on the course line</a>
			</div>
			<ol class="module-list">
				{#each groupModules as module (module.id)}
					<li class="module draft">
						<span class="module-number">{module.number}</span>
						<span class="module-title">{module.title}</span>
						<span class="module-count">{module.lessonCount} lessons</span>
					</li>
				{/each}
			</ol>
		</div>
	</div>
</section>

<style>
	.who {
		display: flex;
		flex-direction: column;
		gap: var(--space-10);
		padding-block: var(--space-section);
	}

	.heading {
		text-align: center;
	}

	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2.2fr);
		gap: var(--space-6);
		align-items: start;
	}

	.group-tab {
		display: block;
		padding: var(--space-4) var(--space-4);
		border-radius: var(--radius-control);
		border: 1.5px dashed var(--border-strong);
		transition:
			background-color var(--duration-base) ease-out,
			border-color var(--duration-base) ease-out;
	}

	.group-tab:hover {
		background: var(--surface);
	}

	.group-tab.selected {
		border-style: solid;
		border-color: var(--ink);
		background: var(--surface);
	}

	.group-name {
		display: block;
		font-family: var(--type-h3-family);
		font-size: var(--type-h3-size);
		font-weight: var(--type-h3-weight);
	}

	.group-hint {
		display: block;
		margin-top: var(--space-1);
		font-size: var(--type-caption-size);
		color: var(--ink-faint);
	}

	.panel {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: var(--space-8);
		padding: var(--space-8);
		border-radius: var(--radius-card);
		background: var(--surface);
		border: 1px solid var(--border);
	}

	.pitch {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-3);
	}

	.lesson-total {
		font-family: var(--type-label-mono-family);
		font-size: var(--type-caption-size);
		color: var(--ink-faint);
	}

	.pitch-text {
		margin: 0;
		font-family: var(--type-lesson-family);
		font-size: var(--type-pitch-size);
		line-height: var(--type-pitch-line-height);
	}

	.course-link {
		font-size: var(--type-body-small-size);
	}

	.module-list {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.module {
		display: grid;
		grid-template-columns: 36px minmax(0, 1fr) auto;
		gap: var(--space-3);
		align-items: center;
		padding: var(--space-3) var(--space-4);
		border-radius: var(--radius-control);
	}

	.module-number {
		font-family: var(--type-label-mono-family);
		font-size: var(--type-caption-size);
		color: var(--ink-faint);
	}

	.module-title {
		font-family: var(--type-h3-family);
		font-size: var(--type-body-small-size);
		font-weight: var(--type-h3-weight);
	}

	.module-count {
		font-family: var(--type-label-mono-family);
		font-size: var(--type-label-mono-size);
		color: var(--ink-faint);
	}

	@media (max-width: 900px) {
		.layout,
		.panel {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	/* Small phones: long module names keep the whole line; the lesson count moves under them. */
	@media (max-width: 480px) {
		.module {
			grid-template-columns: 36px minmax(0, 1fr);
			row-gap: var(--space-1);
		}

		.module-count {
			grid-column: 2;
		}
	}
</style>
