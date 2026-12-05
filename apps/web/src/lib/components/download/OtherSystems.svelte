<!--
  OtherSystems.svelte
  The line under the hero buttons: "Free and open source · also on" and a logo link for each other system.
  macOS opens the Apple chip / Intel chooser; Windows and Linux download straight away.
-->
<script lang="ts">
	import SystemIcon from '../icons/SystemIcon.svelte';
	import MacChooser from './MacChooser.svelte';
	import { releaseDownloadUrl, releaseFiles } from '$lib/site/links';
	import { visitor } from '$lib/site/visitor.svelte';

	const directLinks = [
		{ system: 'Windows', file: releaseFiles.windows },
		{ system: 'Linux', file: releaseFiles.linux }
	] as const;
</script>

<p class="other-systems">
	{#if visitor.isOnPhone}
		<span>Free and open source, for Windows, macOS and Linux</span>
	{:else}
		<span>Free and open source · also on</span>
		{#each directLinks as link (link.system)}
			{#if link.system !== visitor.system}
				<a class="system-link" href={releaseDownloadUrl(link.file)}>
					<SystemIcon system={link.system} size={14} />{link.system}
				</a>
			{/if}
		{/each}
		<MacChooser label={visitor.system === 'macOS' ? 'Other Mac chip' : 'macOS'} />
	{/if}
</p>

<style>
	.other-systems {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: var(--space-2) var(--space-3);
		margin: 0;
		font-size: var(--type-caption-size);
		color: var(--ink-faint);
	}

	.system-link {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		color: var(--ink-faint);
		text-decoration: none;
		transition: color var(--duration-base) ease-out;
	}

	.system-link:hover {
		color: var(--ink);
	}
</style>
