<!--
  folding-panel.svelte
  One of the lesson screen's folding panels (Files, History, Terminal), from docs/DESIGN.md
  "Folding panels": a 32px header with a chevron, the panel's name, a short summary and an
  "only this" button. Clicking the header folds or unfolds the panel.
  A folded panel keeps its content alive but hidden (the terminal's shell keeps running), and
  shrinks to its header so the open panels share the space.

  Inputs: title (e.g. "History"), summary (e.g. "6 commits on main"), isFolded, ontoggle (fold or
          unfold), onshowonly (optional: "only this", a toggle; without it the panel has no such button), isExpanded (true while this panel is
          the only one open through its button: the button shows pressed, "Show all panels"), grow (how much of the free height it takes when
          open; null = only its content's height), isBodyScrollable (optional, true by default; false
          clips the body instead, for content that fits itself, like the history map), tone ("plain" or "terminal" for the dark
          terminal panel), children (the panel's content).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		title,
		summary,
		isFolded,
		ontoggle,
		onshowonly,
		isExpanded = false,
		grow = 1,
		isBodyScrollable = true,
		tone = 'plain',
		children
	}: {
		title: string;
		summary: string;
		isFolded: boolean;
		ontoggle: () => void;
		onshowonly?: () => void;
		isExpanded?: boolean;
		grow?: number | null;
		isBodyScrollable?: boolean;
		tone?: 'plain' | 'terminal';
		children: Snippet;
	} = $props();

	const bodyId = $props.id();
	const isTerminal = $derived(tone === 'terminal');

	/** The panel's flex rule: header only when folded, otherwise its share of the free height. */
	const flexRule = $derived(isFolded || grow === null ? '0 0 auto' : `${grow} 1 0`);
</script>

<section
	aria-label={title}
	style:flex={flexRule}
	class={[
		'flex min-h-8 flex-col overflow-hidden rounded-large border',
		isTerminal ? 'border-terminal-chrome bg-terminal-bg shadow-window' : 'bg-surface'
	]}
>
	<div
		class={[
			'flex h-8 shrink-0 items-center pr-1',
			isTerminal ? 'bg-terminal-chrome text-terminal-muted' : 'text-ink-muted'
		]}
	>
		<button
			type="button"
			onclick={ontoggle}
			aria-expanded={!isFolded}
			aria-controls={bodyId}
			class={[
				'flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-1.5 px-2 text-left',
				isTerminal
					? 'terminal-focus hover:text-terminal-ink'
					: 'hover:bg-surface-sunken hover:text-ink'
			]}
		>
			<svg
				class={[
					'size-3.5 shrink-0 transition-transform duration-(--duration-base)',
					isFolded && '-rotate-90'
				]}
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<path d="m6 9 6 6 6-6" />
			</svg>
			<span class={['type-caption', isTerminal ? 'text-terminal-ink' : 'text-ink']}>{title}</span>
			<span class="type-label-mono-small ml-auto truncate pl-2">{summary}</span>
		</button>
		{#if onshowonly !== undefined}
			<button
				type="button"
				onclick={onshowonly}
				aria-pressed={isExpanded}
				aria-label={isExpanded ? 'Show all panels' : `Show only ${title}`}
				title={isExpanded ? 'Show all panels' : `Show only ${title}`}
				class={[
					'grid size-6.5 shrink-0 cursor-pointer place-items-center rounded-medium',
					isTerminal
						? 'terminal-focus hover:bg-terminal-bg hover:text-terminal-ink'
						: 'hover:bg-surface-sunken hover:text-ink'
				]}
			>
				<svg
					class="size-3.5"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
				</svg>
			</button>
		{/if}
	</div>
	<!-- hidden, never removed: a folded terminal keeps its shell and history. -->
	<div
		id={bodyId}
		hidden={isFolded}
		class={[
			'panel-body min-h-0 flex-1',
			isBodyScrollable ? 'overflow-auto' : 'overflow-hidden',
			isTerminal ? 'flex flex-col' : 'border-t'
		]}
	>
		{@render children()}
	</div>
</section>

<style>
	/* On the dark terminal header the usual focus ring would not show: use the prompt yellow,
	   drawn inside the button so the panel's edge cannot clip it. */
	.terminal-focus:focus-visible {
		outline: 2px solid var(--terminal-prompt);
		outline-offset: -2px;
	}

	/* Opening a panel fades its content in: opacity only, never height (docs/DESIGN.md "Motion").
	   The duration token is 0 when reduce motion is on, so it then simply appears. */
	.panel-body:not([hidden]) {
		animation: panel-fade-in var(--duration-base) ease-out;
	}

	@keyframes panel-fade-in {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
</style>
