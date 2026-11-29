<!--
  LessonHeader.svelte
  The top of a lesson: the eyebrow (lesson number box, module, Pro Git citation), the Reading
  mode button on the right, and the title.
  Inputs: title, lessonNumber (e.g. "05", or null if the lesson is in no path), moduleTitle,
          bookSection (e.g. "2.2 Recording Changes"), bookUrl (the online Pro Git section),
          isReadingMode (optional: true while only the lesson is shown),
          onReadingModeToggle (optional: turns reading mode on or off; no button without it),
          readingTools (optional: shown under the eyebrow while reading mode is on).
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { handleExternalLinkClick } from '$lib/tauri/open-external';

	let {
		title,
		lessonNumber,
		moduleTitle,
		bookSection,
		bookUrl,
		isReadingMode = false,
		onReadingModeToggle,
		readingTools
	}: {
		title: string;
		lessonNumber: string | null;
		moduleTitle: string;
		bookSection: string;
		bookUrl: string;
		isReadingMode?: boolean;
		onReadingModeToggle?: () => void;
		readingTools?: Snippet;
	} = $props();
</script>

<header class="flex flex-col gap-2.5">
	<div class="type-caption flex flex-wrap items-center gap-2 text-ink-muted">
		{#if lessonNumber !== null}
			<span class="type-label-mono rounded-small border border-border-strong px-1.5 py-px text-ink">
				{lessonNumber}
			</span>
		{/if}
		<span>{moduleTitle}</span>
		<span aria-hidden="true">·</span>
		<!-- The online Pro Git is not an app page, so SvelteKit's resolve() does not apply.
		     In the desktop app the click opens the system browser (see open-external.ts). -->
		<!-- eslint-disable svelte/no-navigation-without-resolve -->
		<a
			href={bookUrl}
			target="_blank"
			rel="noreferrer"
			onclick={(event) => handleExternalLinkClick(event, bookUrl)}
			class="text-link hover:underline"
		>
			Pro Git {bookSection}
		</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
		{#if onReadingModeToggle !== undefined}
			<button
				type="button"
				onclick={onReadingModeToggle}
				aria-pressed={isReadingMode}
				title={isReadingMode
					? 'Show the panels again (Esc)'
					: 'Hide the side panel, Files, History and Terminal'}
				class={[
					'type-small ml-auto flex h-7 cursor-pointer items-center gap-1.5 rounded-medium border px-2.5',
					isReadingMode
						? 'border-primary bg-primary text-on-primary'
						: 'bg-surface text-ink-muted hover:bg-surface-sunken hover:text-ink'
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
					<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5" />
					<path d="M5 4.5v15A1.5 1.5 0 0 0 6.5 21H19" />
				</svg>
				<!-- One fixed label; aria-pressed says whether it is on (a changing label confuses
				     screen readers). -->
				Reading mode
			</button>
		{/if}
	</div>
	{#if isReadingMode && readingTools !== undefined}
		{@render readingTools()}
	{/if}
	<h1 class="type-h1 m-0">{title}</h1>
</header>
