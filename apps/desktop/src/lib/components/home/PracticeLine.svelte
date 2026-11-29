<!--
  PracticeLine.svelte
  The practice repository as ONE quiet line of mono text at the bottom of the continue block,
  like "Practice repo · 2 changed · 1 staged · 6 commits on main". Shows nothing when there is
  no snapshot (the folder was never built, or the app runs outside the desktop window).

  Input: snapshot (the practice repository's state, or null).
-->
<script lang="ts">
	import type { RepoSnapshot } from '@gitremastered/course-engine/types/repo-snapshot';
	import { describePracticeLine } from '$lib/home/practice-line';

	let { snapshot }: { snapshot: RepoSnapshot | null } = $props();
</script>

{#if snapshot !== null}
	<p class="type-label-mono m-0 border-t pt-3 text-ink-muted">{describePracticeLine(snapshot)}</p>
{/if}
