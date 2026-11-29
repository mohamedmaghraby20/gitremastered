<!--
  Sidebar.svelte
  The side panel on the left of every screen, in one of two shapes: "full" (248px, links with
  text, path progress, the module's lessons) or "rail" (56px, an icon and a short word per
  link, the lesson pages' default). On lesson pages the student switches between the two with
  a button; the panel never changes shape by itself.
  When the shape changes, keyboard focus moves to the new shape's open / fold button, so it is
  not lost.
  Inputs: currentPath (the path of the page on screen), variant ("full" or "rail"),
          canFold (optional: true on lesson pages, where the fold / open button shows),
          onfoldchange (optional: called with true to open the full panel, false to fold it).
-->
<script lang="ts">
	import { tick } from 'svelte';
	import SidebarFull from './SidebarFull.svelte';
	import SidebarRail from './SidebarRail.svelte';

	let {
		currentPath,
		variant,
		canFold = false,
		onfoldchange = () => {}
	}: {
		currentPath: string;
		variant: 'full' | 'rail';
		canFold?: boolean;
		onfoldchange?: (isOpen: boolean) => void;
	} = $props();

	let wrapper: HTMLDivElement | undefined = $state();

	/**
	 * Switches the shape and puts keyboard focus on the button that switches it back.
	 * @param isOpen - true to open the full panel, false to fold it to the rail
	 */
	async function switchShape(isOpen: boolean): Promise<void> {
		onfoldchange(isOpen);
		await tick();
		wrapper?.querySelector<HTMLButtonElement>('[data-shape-toggle]')?.focus();
	}
</script>

<!-- display: contents keeps the panel's own layout; the wrapper only helps find the button. -->
<div bind:this={wrapper} class="contents">
	{#if variant === 'rail'}
		<SidebarRail {currentPath} onopen={() => void switchShape(true)} />
	{:else}
		<SidebarFull {currentPath} onfold={canFold ? () => void switchShape(false) : undefined} />
	{/if}
</div>
