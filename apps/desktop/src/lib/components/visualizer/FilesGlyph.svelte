<!--
  FilesGlyph.svelte
  The small drawn icon in front of each Files card's name, telling Git's three areas apart
  by shape as well as color (docs/DESIGN.md "draft → highlighted → inked"):
  a dashed draft page, a page with a highlighter stripe, a stack of inked snapshots.

  Input: kind ("working", "staging" or "repository").
-->
<script lang="ts">
	let { kind }: { kind: 'working' | 'staging' | 'repository' } = $props();
</script>

<svg class="size-3 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
	{#if kind === 'working'}
		<path
			d="M3.5 1.5h6l3 3v10h-9z"
			stroke="var(--git-working)"
			stroke-width="1.3"
			stroke-dasharray="2 1.6"
		/>
	{:else if kind === 'staging'}
		<path d="M3.5 1.5h6l3 3v10h-9z" stroke="var(--git-staging-edge)" stroke-width="1.3" />
		<rect x="2" y="7" width="12" height="3.5" rx="1" fill="var(--git-staging)" />
	{:else}
		<rect x="2.5" y="5" width="9" height="9.5" rx="1" stroke="currentColor" stroke-width="1.3" />
		<path d="M5 3h8.5v9" stroke="currentColor" stroke-width="1.3" />
	{/if}
</svg>
