<!--
  TabList.svelte
  A row (or column) of tabs that follows the ARIA tabs pattern: one tab in the Tab order,
  arrow keys move between tabs, Home and End jump. The look comes from the parent through
  the tab snippet, so the same behavior serves the learner groups and the lesson layers.
  Props: label (what the tabs choose), count, selected (bindable index), idPrefix, vertical, tab (snippet).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { tabIndexAfterKey } from '$lib/site/tabs';

	let {
		label,
		count,
		selected = $bindable(0),
		idPrefix,
		vertical = false,
		tab
	}: {
		label: string;
		count: number;
		selected: number;
		idPrefix: string;
		vertical?: boolean;
		tab: Snippet<[number, boolean]>;
	} = $props();

	let tabElements: HTMLButtonElement[] = $state([]);
	let tabIndexes = $derived(Array.from({ length: count }, (_, index) => index));

	/** Moves the selection with the arrow, Home and End keys, and focuses the new tab. */
	function moveWithKeys(event: KeyboardEvent, index: number): void {
		const nextIndex = tabIndexAfterKey(event.key, index, count);
		if (nextIndex === null) {
			return;
		}
		event.preventDefault();
		selected = nextIndex;
		tabElements[nextIndex]?.focus();
	}
</script>

<div
	role="tablist"
	aria-label={label}
	aria-orientation={vertical ? 'vertical' : 'horizontal'}
	class={['tabs', { vertical }]}
>
	{#each tabIndexes as index (index)}
		<button
			type="button"
			role="tab"
			id={`${idPrefix}-tab-${index}`}
			aria-controls={`${idPrefix}-panel`}
			aria-selected={selected === index}
			tabindex={selected === index ? 0 : -1}
			bind:this={tabElements[index]}
			onclick={() => (selected = index)}
			onkeydown={(event) => moveWithKeys(event, index)}
		>
			{@render tab(index, selected === index)}
		</button>
	{/each}
</div>

<style>
	.tabs {
		display: flex;
		gap: var(--space-2);
	}

	.tabs.vertical {
		flex-direction: column;
		gap: var(--space-2);
	}

	button {
		flex: 1;
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		color: inherit;
		text-align: left;
		cursor: pointer;
	}
</style>
