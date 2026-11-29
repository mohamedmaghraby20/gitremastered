<!--
  SidebarRail.svelte
  The folded, 56px-wide side panel used on lesson pages: per main link a 14px icon with a short
  word under it (Home, Map, Index, Settings), so every icon says where it leads. A button at
  the bottom opens the full side panel.
  Inputs: currentPath (the path of the page on screen), onopen (opens the full panel).
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { isLinkActive, mainLinks } from '$lib/navigation/navigation-links';
	import type { NavigationIconName } from '$lib/navigation/navigation-links';
	import NavigationIcon from './NavigationIcon.svelte';

	let { currentPath, onopen }: { currentPath: string; onopen: () => void } = $props();

	/** The short word under each icon; the link's full name stays its accessible name. */
	const shortLabels: Record<NavigationIconName, string> = {
		home: 'Home',
		'course-map': 'Map',
		commands: 'Index',
		settings: 'Settings'
	};
</script>

<nav
	aria-label="Main"
	class="flex w-14 shrink-0 flex-col items-center gap-1 border-r bg-surface-sunken py-3"
>
	{#each mainLinks as link (link.href)}
		{@const isActive = isLinkActive(currentPath, link.href)}
		<a
			href={resolve(link.href)}
			aria-label={link.label}
			title={link.label}
			aria-current={isActive ? 'page' : undefined}
			class={[
				'flex w-11.5 flex-col items-center gap-0.5 rounded-medium py-1.5',
				isActive ? 'bg-surface text-ink ring-1 ring-border-strong' : 'text-ink-muted hover:text-ink'
			]}
		>
			<NavigationIcon name={link.icon} size="small" />
			<span class="type-label-small" aria-hidden="true">{shortLabels[link.icon]}</span>
		</a>
	{/each}
	<button
		type="button"
		onclick={onopen}
		data-shape-toggle
		aria-label="Open the side panel"
		title="Open the side panel"
		class="mt-auto grid size-8 cursor-pointer place-items-center rounded-medium text-ink-muted hover:bg-surface hover:text-ink"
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
			<rect x="3" y="4" width="18" height="16" rx="2" />
			<path d="M9 4v16M13 10l2 2-2 2" />
		</svg>
	</button>
</nav>
