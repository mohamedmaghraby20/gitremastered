<!--
  ReadingOutline.svelte
  Reading mode's section outline (docs/DESIGN.md "Reading mode"): the layer's "###" headings,
  shown small in the empty left margin. The section being read is highlighted as the student
  scrolls; a click (or Enter) jumps to that section and moves focus to its heading.
  The parent hides it when the window has no room for a margin.

  Inputs: markdown (the layer's text, for the headings' names),
          scrollArea (the lesson column that scrolls), panelId (the id of the layer's tab panel,
          whose h3 headings the outline points at).
-->
<script lang="ts">
	import { tick } from 'svelte';
	import { buildLessonOutline } from '$lib/reading/reading-mode';
	import { isMotionReduced } from '$lib/settings/display-settings';

	let {
		markdown,
		scrollArea,
		panelId
	}: { markdown: string; scrollArea: HTMLElement | undefined; panelId: string } = $props();

	const outline = $derived(buildLessonOutline(markdown));
	let headings: HTMLElement[] = $state([]);
	let currentIndex = $state(0);

	// Finds the layer's headings once it is drawn, and follows which one is being read.
	$effect(() => {
		void markdown;
		const area = scrollArea;
		if (area === undefined) {
			return;
		}
		let observer: IntersectionObserver | undefined;
		void tick().then(() => {
			headings = [...area.querySelectorAll<HTMLElement>(`#${panelId} h3`)];
			observer = new IntersectionObserver(
				(entries) => {
					for (const entry of entries) {
						if (entry.isIntersecting) {
							currentIndex = headings.indexOf(entry.target as HTMLElement);
						}
					}
				},
				{ root: area, rootMargin: '0px 0px -70% 0px' }
			);
			for (const heading of headings) {
				observer.observe(heading);
			}
		});
		return () => observer?.disconnect();
	});

	/**
	 * Scrolls to a section and puts focus on its heading.
	 * @param index - the section's position in the outline
	 */
	function jumpTo(index: number): void {
		const heading = headings[index];
		if (heading === undefined) {
			return;
		}
		heading.setAttribute('tabindex', '-1');
		heading.scrollIntoView({ block: 'start', behavior: isMotionReduced() ? 'auto' : 'smooth' });
		heading.focus({ preventScroll: true });
		currentIndex = index;
	}
</script>

{#if outline.length > 1}
	<nav aria-label="Sections in this lesson" class="reading-outline">
		<ol class="m-0 flex list-none flex-col gap-1 p-0">
			{#each outline as item, index (index)}
				<li>
					<button
						type="button"
						onclick={() => jumpTo(index)}
						aria-current={index === currentIndex ? 'location' : undefined}
						class={[
							'type-small w-full cursor-pointer border-l-2 bg-transparent py-1 pl-3 text-left',
							index === currentIndex
								? 'border-primary text-ink'
								: 'border-transparent text-ink-muted hover:text-ink'
						]}
					>
						{item.title}
					</button>
				</li>
			{/each}
		</ol>
	</nav>
{/if}
