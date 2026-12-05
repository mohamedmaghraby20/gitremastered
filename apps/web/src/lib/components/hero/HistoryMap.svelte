<!--
  HistoryMap.svelte
  The toy repository's commits as a small metro line on the dark hero scene:
  main below, other branches above, HEAD's commit in yellow, a label at each branch tip.
  Props: repository (the toy repository to draw).
-->
<script lang="ts">
	import { buildHistoryMap, historyMapHeight } from '$lib/playground/history-map';
	import type { ToyRepository } from '$lib/playground/toy-repository';

	let { repository }: { repository: ToyRepository } = $props();

	let map = $derived(buildHistoryMap(repository));
	let description = $derived(
		`History with ${repository.commits.length} commits, HEAD on ${repository.head}`
	);
</script>

<div class="history">
	<span class="history-name">History</span>
	<!-- Focusable on purpose: keyboard users must be able to scroll a long history sideways (WCAG 2.1.1). -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="scroll" role="region" tabindex="0" aria-label="Commit history, scrolls sideways">
		<svg
			width={map.width}
			height={historyMapHeight}
			viewBox={`0 0 ${map.width} ${historyMapHeight}`}
			role="img"
			aria-label={description}
		>
			{#each map.edges as edge (edge.key)}
				<path d={edge.path} class:side={edge.isSideLine} />
			{/each}
			{#each map.nodes as node (node.id)}
				<g class="station">
					<circle
						cx={node.x}
						cy={node.y}
						r={node.isHead ? 9 : 7}
						class:head={node.isHead}
						class:branch={node.lane === 1}
					/>
					<text x={node.x} y={node.lane === 0 ? 112 : 18}>{node.id.slice(0, 4)}</text>
				</g>
			{/each}
			{#each map.labels as label (label.name)}
				<g class="label" class:current={label.isHead}>
					<rect x={label.x} y={label.y} width={label.width} height="18" rx="4" />
					<text x={label.x + label.width / 2} y={label.y + 13}>{label.name}</text>
				</g>
			{/each}
		</svg>
	</div>
</div>

<style>
	.history {
		padding: var(--space-3) var(--space-3) var(--space-2);
		border-radius: var(--radius-control);
		border: 1px solid color-mix(in srgb, var(--terminal-ink) 8%, transparent);
		background: color-mix(in srgb, var(--terminal-ink) 3%, var(--terminal-bg));
		text-align: left;
	}

	.history-name {
		font-family: var(--type-caption-family);
		font-size: var(--type-caption-size);
		font-weight: var(--type-caption-weight);
		color: var(--terminal-muted);
	}

	.scroll {
		overflow-x: auto;
	}

	svg {
		display: block;
	}

	path {
		fill: none;
		stroke: var(--terminal-ink);
		stroke-width: 2.5;
	}

	path.side {
		stroke: var(--terminal-muted);
		stroke-dasharray: 5 4;
	}

	circle {
		fill: var(--terminal-ink);
		stroke: var(--terminal-ink);
		stroke-width: 2.5;
	}

	circle.branch {
		fill: var(--terminal-bg);
	}

	circle.head {
		fill: var(--terminal-prompt);
		stroke: var(--terminal-prompt);
	}

	.station {
		animation: arrive var(--duration-visual) ease-out both;
	}

	.station text {
		font-family: var(--type-label-mono-family);
		font-size: var(--type-label-mono-small-size);
		fill: var(--terminal-muted);
		text-anchor: middle;
	}

	.label rect {
		fill: var(--terminal-snippet);
	}

	.label text {
		font-family: var(--type-label-mono-family);
		font-size: var(--type-label-mono-size);
		fill: var(--terminal-ink);
		text-anchor: middle;
	}

	.label.current rect {
		fill: var(--terminal-prompt);
	}

	.label.current text {
		fill: var(--on-highlight);
	}

	@keyframes arrive {
		from {
			opacity: 0;
		}
	}
</style>
