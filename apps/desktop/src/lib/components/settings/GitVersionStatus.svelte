<!--
  GitVersionStatus.svelte
  Settings row: asks the Rust core which Git is installed and shows "Git 2.x found" with a
  success dot, or "Git not found" with a danger dot. The words say it too, so status is never
  shown by color alone.
  Input: none.
-->
<script lang="ts">
	import { getGitVersion } from '$lib/tauri/commands';

	// Started once when the row appears; the {#await} block below shows each stage.
	const gitVersionRequest = getGitVersion();
</script>

<div class="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
	<div>
		<div class="font-semibold">Git on this computer</div>
		<div class="type-small text-ink-muted">The terminal and the lessons use this Git.</div>
	</div>
	<span class="type-code flex items-center gap-2" aria-live="polite">
		{#await gitVersionRequest}
			<span class="text-ink-muted">Checking…</span>
		{:then gitVersion}
			<span class="size-2.5 rounded-full bg-success" aria-hidden="true"></span>
			<span>Git {gitVersion} found</span>
		{:catch}
			<span class="size-2.5 rounded-full bg-danger" aria-hidden="true"></span>
			<span>Git not found</span>
		{/await}
	</span>
</div>
