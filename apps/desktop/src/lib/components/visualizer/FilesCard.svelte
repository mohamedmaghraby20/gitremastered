<!--
  FilesCard.svelte
  One of the three narrow cards in the Files panel: a header row (drawn icon, the area's
  name, a count) and the area's items below. Every card has the same fixed height, so the
  panel never grows or shrinks; items that do not fit are cut off at the bottom.
  The card's look follows docs/DESIGN.md "draft → highlighted → inked".

  Inputs: name (e.g. "Staging area"), hint (tooltip: what the area holds),
          tone ("working", "staging" or "repository"), count (the number in the header),
          children (the items).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import FilesGlyph from './FilesGlyph.svelte';

	let {
		name,
		hint,
		tone,
		count,
		children
	}: {
		name: string;
		hint: string;
		tone: 'working' | 'staging' | 'repository';
		count: number;
		children: Snippet;
	} = $props();

	/** The card's colors and edge for each area. */
	const toneClasses = {
		working: 'border border-border bg-surface',
		staging: 'border border-git-staging-edge/45 bg-git-staging-wash',
		repository: 'bg-git-repository text-on-git-repository'
	};
</script>

<section
	aria-label={name}
	class={[
		'grid min-w-0 grid-rows-[auto_minmax(0,1fr)] gap-1 rounded-medium px-2 py-1.5',
		'h-26',
		toneClasses[tone]
	]}
>
	<!-- Plain text, not a heading: the panel title above is the folding button. -->
	<div class="flex min-w-0 items-center gap-1.5" title={hint}>
		<FilesGlyph kind={tone} />
		<span
			class={[
				'type-caption truncate',
				tone === 'working' && 'text-ink-muted',
				tone === 'staging' && 'text-git-staging-edge'
			]}
		>
			{name}
		</span>
		<span class="type-label-mono-small ml-auto shrink-0 opacity-75">{count}</span>
	</div>
	<ul class="m-0 flex min-w-0 list-none flex-col gap-0.5 overflow-hidden p-0">
		{@render children()}
	</ul>
</section>
