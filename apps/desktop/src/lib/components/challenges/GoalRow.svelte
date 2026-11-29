<!--
  GoalRow.svelte
  One line of the challenge checklist. A finished goal gets the soft marker stroke under its
  words and the word "done" (docs/DESIGN.md, "Progress marks"); an open goal is plain text.
  Status is always in words, never by color alone.
  Inputs: label (the goal in words), isMet.
-->
<script lang="ts">
	let { label, isMet }: { label: string; isMet: boolean } = $props();
</script>

<li class={['flex items-center gap-2.5', !isMet && 'text-ink-muted']}>
	<span
		class={[isMet && 'bg-[linear-gradient(transparent_58%,var(--highlight-soft)_58%)]']}
		data-testid="goal-label"
		data-met={isMet}
	>
		{label}
	</span>
	{#if isMet}
		<span class="type-caption text-ink-faint">done</span>
	{:else}
		<span class="sr-only">(not done yet)</span>
	{/if}
</li>
