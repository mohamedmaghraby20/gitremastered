<!--
  GitMissingBanner.svelte
  A calm banner at the top of Home that shows only when Git is not installed: the practice
  terminal and the lessons need it. It links to the Git download page (opened in the system
  browser). While the check runs, or when Git is found, it shows nothing.

  Input: findGitVersion (optional: asks which Git is installed; tests pass a fake).
-->
<script lang="ts">
	import { getGitVersion } from '$lib/tauri/commands';
	import { handleExternalLinkClick } from '$lib/tauri/open-external';

	let { findGitVersion = getGitVersion }: { findGitVersion?: () => Promise<string> } = $props();

	const gitDownloadUrl = 'https://git-scm.com/downloads';

	let isGitMissing = $state(false);

	// Checked once when Home appears; a failed check means Git was not found.
	$effect(() => {
		findGitVersion().catch(() => (isGitMissing = true));
	});

	/**
	 * Opens the Git download page in the system browser instead of inside the app.
	 * @param event - the click
	 */
	function openGitDownload(event: MouseEvent): void {
		handleExternalLinkClick(event, gitDownloadUrl);
	}
</script>

{#if isGitMissing}
	<div
		role="status"
		class="flex flex-wrap items-center gap-3 rounded-medium border bg-surface px-4 py-3"
	>
		<span class="size-2.5 shrink-0 rounded-full bg-warning" aria-hidden="true"></span>
		<span class="min-w-0 flex-1">Git isn't installed. The practice terminal needs it.</span>
		<!-- The Git website is not an app page; the click opens the system browser. -->
		<!-- eslint-disable svelte/no-navigation-without-resolve -->
		<a href={gitDownloadUrl} target="_blank" rel="noreferrer" onclick={openGitDownload}>
			Download Git
		</a>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</div>
{/if}
