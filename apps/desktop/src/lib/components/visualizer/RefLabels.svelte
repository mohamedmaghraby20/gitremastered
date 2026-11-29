<!--
  RefLabels.svelte
  The labels above a commit, on the history map and in lesson diagrams (docs/DESIGN.md "HEAD"):
  - HEAD as plain text, the way `git log` prints it: "HEAD → main" when HEAD goes through a
    branch, "HEAD (detached)" when it points straight at the commit. A soft marker stroke sits
    under the word HEAD. No box and never "you";
  - each other local branch as a small outlined label with just its name;
  - each remote-tracking branch (like origin/main) with a dashed outline;
  - each tag with a dotted outline and the word "tag".
  Each kind has its own outline, so color is never the only difference.

  Inputs: isHead, isHeadDetached, headBranchName (optional: the branch HEAD goes through;
          when left out and only one branch points here, that branch is used),
          branchNames, remoteBranchNames, tagNames.
-->
<script lang="ts">
	let {
		isHead,
		isHeadDetached = false,
		headBranchName = null,
		branchNames,
		remoteBranchNames = [],
		tagNames = []
	}: {
		isHead: boolean;
		isHeadDetached?: boolean;
		headBranchName?: string | null;
		branchNames: string[];
		remoteBranchNames?: string[];
		tagNames?: string[];
	} = $props();

	/** The branch named in "HEAD → …", or null when HEAD is detached or not here. */
	const branchBehindHead = $derived.by(() => {
		if (!isHead || isHeadDetached) {
			return null;
		}
		if (headBranchName !== null) {
			return headBranchName;
		}
		return branchNames.length === 1 ? branchNames[0] : null;
	});

	/** The other local branches here: the one in "HEAD → …" is not repeated. */
	const otherBranchNames = $derived(
		branchNames.filter((branchName) => branchName !== branchBehindHead)
	);
</script>

{#if isHead}
	<span
		class="type-label-mono-small whitespace-nowrap text-ink"
		title={isHeadDetached
			? 'HEAD points straight at this commit, not at a branch'
			: 'HEAD: the commit your next commit builds on'}
	>
		<span class="head-word font-medium">HEAD</span>
		{#if isHeadDetached}
			<span class="text-ink-muted">(detached)</span>
		{:else if branchBehindHead !== null}
			<span class="text-ink-faint" aria-label="points at">→</span>
			<span>{branchBehindHead}</span>
		{/if}
	</span>
{/if}
{#each otherBranchNames as branchName (branchName)}
	<span
		class="type-label-mono-small rounded-small border border-git-branch bg-surface px-1 text-ink"
		title={`Branch ${branchName}`}
	>
		{branchName}
	</span>
{/each}
{#each remoteBranchNames as remoteBranchName (remoteBranchName)}
	<span
		class="type-label-mono-small rounded-small border border-dashed border-git-remote bg-surface px-1 text-ink"
		title={`Remote-tracking branch ${remoteBranchName}`}
	>
		{remoteBranchName}
	</span>
{/each}
{#each tagNames as tagName (tagName)}
	<span
		class="type-label-mono-small rounded-small border border-dotted border-border-strong bg-surface px-1 text-ink"
		title={`Tag ${tagName}`}
	>
		<span class="text-ink-faint">tag</span>
		<span>{tagName}</span>
	</span>
{/each}

<style>
	/* The soft marker stroke under the word HEAD (docs/DESIGN.md: highlight-soft, never highlight). */
	.head-word {
		background: linear-gradient(transparent 58%, var(--highlight-soft) 58%);
	}
</style>
