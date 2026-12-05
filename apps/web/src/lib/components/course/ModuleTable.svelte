<!--
  ModuleTable.svelte
  The 13 modules as table rows. Pointing at a row previews its stations on the course line;
  clicking picks it, and it stays picked (soft yellow) until another is picked.
  Props: modules, picked (the picked module), onPick, onPreview (called with an index, or null to stop).
-->
<script lang="ts">
	import type { ModuleFact } from '$lib/course/course-facts';
	import { moduleSummaries } from '$lib/site/landing-copy';

	let {
		modules,
		picked,
		onPick,
		onPreview
	}: {
		modules: ModuleFact[];
		picked: number;
		onPick: (moduleIndex: number) => void;
		onPreview: (moduleIndex: number | null) => void;
	} = $props();
</script>

<ul class="table">
	{#each modules as module, index (module.id)}
		<li>
			<button
				type="button"
				class={['row', { picked: picked === index }]}
				aria-pressed={picked === index}
				onclick={() => onPick(index)}
				onmouseenter={() => onPreview(index)}
				onmouseleave={() => onPreview(null)}
				onfocus={() => onPreview(index)}
				onblur={() => onPreview(null)}
			>
				<span class="number">{String(index + 1).padStart(2, '0')}</span>
				<span class="title">{module.title}</span>
				<span class="summary">{moduleSummaries[module.id] ?? ''}</span>
				<span class="count">{module.lessonCount} lessons</span>
			</button>
		</li>
	{/each}
</ul>

<style>
	.table {
		margin: 0;
		padding: 0;
		list-style: none;
		border-radius: var(--radius-card);
		overflow: hidden;
		border: 1px solid var(--border);
	}

	.row:focus-visible {
		outline-offset: -3px;
	}

	li + li .row {
		border-top: 1px solid var(--border);
	}

	.row {
		width: 100%;
		display: grid;
		grid-template-columns: var(--space-12) minmax(0, 1fr) minmax(0, 1.6fr) 96px;
		gap: var(--space-4);
		align-items: center;
		padding: var(--space-3) var(--space-5);
		border: 0;
		background: var(--canvas);
		color: var(--ink);
		font: inherit;
		text-align: left;
		cursor: pointer;
		transition: background-color var(--duration-base) ease-out;
	}

	.row:hover {
		background: var(--surface);
	}

	.row.picked {
		background: var(--git-staging-wash);
	}

	.number {
		font-family: var(--type-label-mono-family);
		font-size: var(--type-caption-size);
		color: var(--ink-faint);
	}

	.title {
		font-family: var(--type-h3-family);
		font-size: var(--type-body-small-size);
		font-weight: var(--type-h3-weight);
	}

	.summary {
		font-size: var(--type-small-size);
		color: var(--ink-muted);
	}

	.count {
		font-family: var(--type-label-mono-family);
		font-size: var(--type-label-mono-size);
		color: var(--ink-faint);
		text-align: right;
	}

	/* On a phone: number, title and count on the first line, the summary under the title. */
	@media (max-width: 760px) {
		.row {
			grid-template-columns: 36px minmax(0, 1fr) auto;
			grid-template-areas:
				'number title title'
				'number summary count';
			row-gap: var(--space-1);
		}

		.number {
			grid-area: number;
		}

		.title {
			grid-area: title;
		}

		.summary {
			grid-area: summary;
		}

		.count {
			grid-area: count;
			white-space: nowrap;
		}
	}
</style>
