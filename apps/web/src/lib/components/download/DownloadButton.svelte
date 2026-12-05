<!--
  DownloadButton.svelte
  The main download key. On a computer: the visitor's system logo and "Download for <system>",
  linking straight to that system's release file on GitHub. On a phone or tablet, where the app
  can't be installed: "Download for desktop", opening the releases page to pick a file later.
  Props: onDark (true on a dark band, where the key is yellow).
-->
<script lang="ts">
	import SystemIcon from '../icons/SystemIcon.svelte';
	import DownloadIcon from '../icons/DownloadIcon.svelte';
	import { releaseDownloadUrl, releaseFileFor, releasesUrl } from '$lib/site/links';
	import { visitor } from '$lib/site/visitor.svelte';

	let { onDark = false }: { onDark?: boolean } = $props();

	let downloadUrl = $derived(
		visitor.isOnPhone
			? `${releasesUrl}/latest`
			: releaseDownloadUrl(releaseFileFor(visitor.system, visitor.macChip))
	);
</script>

<a class={['key', onDark ? 'key-on-dark' : 'key-primary']} href={downloadUrl}>
	{#if visitor.isOnPhone}
		<DownloadIcon size={18} />
		Download for desktop
	{:else}
		<SystemIcon system={visitor.system} />
		Download for {visitor.system}
	{/if}
</a>
