<!--
  ThreeAreas.svelte
  Git's three areas on the dark hero scene: files in the working tree (dashed draft),
  in the staging area (yellow highlight) and the repository's commit count (inked).
  Props: repository (the toy repository to show).
-->
<script lang="ts">
	import type { ToyRepository } from '$lib/playground/toy-repository';

	let { repository }: { repository: ToyRepository } = $props();

	let fileNames = $derived(Object.keys(repository.files));
	let workingFiles = $derived(fileNames.filter((file) => repository.files[file] === 'working'));
	let stagedFiles = $derived(fileNames.filter((file) => repository.files[file] === 'staged'));
</script>

<div class="areas">
	<div class="area working">
		<span class="area-name">Working tree</span>
		{#each workingFiles as file (file)}<span class="file working-file">{file}</span>{/each}
	</div>
	<div class="area staging">
		<span class="area-name">Staging area</span>
		{#each stagedFiles as file (file)}<span class="file staged-file">{file}</span>{/each}
	</div>
	<div class="area repository">
		<span class="area-name">Repository</span>
		<span class="commit-count">{repository.commits.length} commits</span>
	</div>
</div>

<style>
	.areas {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-3);
	}

	.area {
		min-height: 132px;
		box-sizing: border-box;
		padding: var(--space-3);
		border-radius: var(--radius-control);
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		text-align: left;
	}

	.area-name {
		font-family: var(--type-caption-family);
		font-size: var(--type-caption-size);
		font-weight: var(--type-caption-weight);
	}

	.working {
		border: 1.5px dashed color-mix(in srgb, var(--terminal-ink) 28%, transparent);
		background: color-mix(in srgb, var(--terminal-ink) 3%, var(--terminal-bg));
		color: var(--terminal-muted);
	}

	.staging {
		border: 1.5px solid color-mix(in srgb, var(--git-staging) 50%, transparent);
		background: color-mix(in srgb, var(--git-staging) 7%, var(--terminal-bg));
		color: var(--git-staging);
	}

	.repository {
		border: 1px solid color-mix(in srgb, var(--terminal-ink) 22%, transparent);
		background: color-mix(in srgb, var(--terminal-ink) 10%, var(--terminal-bg));
		color: var(--terminal-ink);
	}

	.file,
	.commit-count {
		font-family: var(--type-label-mono-family);
		font-size: var(--type-label-mono-size);
		overflow-wrap: anywhere;
	}

	.file {
		padding: var(--space-2) var(--space-2);
		border-radius: var(--radius-medium);
		animation: arrive var(--duration-visual) ease-out both;
	}

	.working-file {
		border: 1.5px dashed color-mix(in srgb, var(--terminal-ink) 40%, transparent);
		color: var(--terminal-ink);
	}

	.staged-file {
		background: var(--git-staging);
		color: var(--on-highlight);
	}

	.commit-count {
		opacity: 0.8;
	}

	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateY(6px) scale(0.96);
		}
	}

	@media (max-width: 560px) {
		.areas {
			grid-template-columns: minmax(0, 1fr);
		}

		.area {
			min-height: 76px;
		}
	}
</style>
