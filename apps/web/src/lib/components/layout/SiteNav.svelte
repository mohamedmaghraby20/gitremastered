<!--
  SiteNav.svelte
  The top bar: logo on the left, section links in the middle, the theme switch, the GitHub icon
  and a compact download key on the right. It scrolls away with the page (not fixed).
-->
<script lang="ts">
	import SiteLogo from './SiteLogo.svelte';
	import ThemeSwitch from './ThemeSwitch.svelte';
	import GitHubIcon from '../icons/GitHubIcon.svelte';
	import DownloadIcon from '../icons/DownloadIcon.svelte';
	import { releaseDownloadUrl, releaseFileFor, releasesUrl, repositoryUrl } from '$lib/site/links';
	import { visitor } from '$lib/site/visitor.svelte';

	const sectionLinks = [
		{ label: "What's inside", href: '/#inside' },
		{ label: "Who it's for", href: '/#who' },
		{ label: 'Course', href: '/#course' },
		{ label: 'Open source', href: '/#open' }
	];

	// On a phone the key opens the releases page; on a computer it downloads that system's file.
	let downloadUrl = $derived(
		visitor.isOnPhone
			? `${releasesUrl}/latest`
			: releaseDownloadUrl(releaseFileFor(visitor.system, visitor.macChip))
	);
	let downloadLabel = $derived(
		visitor.isOnPhone ? 'Download for desktop' : `Download for ${visitor.system}`
	);
</script>

<div class="nav-outer">
	<nav aria-label="Main" class="nav">
		<a href="/" class="home-link" aria-label="GitRemastered home"><SiteLogo /></a>
		<ul class="section-links">
			{#each sectionLinks as link (link.href)}
				<li><a class="section-link" href={link.href}>{link.label}</a></li>
			{/each}
		</ul>
		<div class="actions">
			<ThemeSwitch />
			<a
				class="icon-link"
				href={repositoryUrl}
				aria-label="GitRemastered on GitHub"
				title="GitRemastered on GitHub"
			>
				<GitHubIcon size={17} />
			</a>
			<a
				class="key key-compact key-primary"
				href={downloadUrl}
				title={downloadLabel}
				aria-label={downloadLabel}
			>
				<DownloadIcon size={15} /><span class="download-label">Download</span>
			</a>
		</div>
	</nav>
</div>

<style>
	.nav-outer {
		padding: var(--space-3) var(--space-4) 0;
	}

	.nav {
		max-width: var(--width-page);
		margin: 0 auto;
		box-sizing: border-box;
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: var(--space-4);
		padding: var(--space-2) var(--space-2) var(--space-2) var(--space-5);
		border: 1px solid color-mix(in srgb, var(--ink) 8%, transparent);
		border-radius: var(--radius-card);
	}

	.home-link {
		justify-self: start;
	}

	.section-links {
		display: flex;
		gap: var(--space-7);
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: var(--type-small-size);
	}

	.section-link {
		color: var(--ink-muted);
		text-decoration: none;
		background: linear-gradient(transparent 62%, var(--highlight) 62%) no-repeat 0 0 / 0% 100%;
		transition:
			background-size 300ms ease-out,
			color var(--duration-base) ease-out;
	}

	.section-link:hover {
		color: var(--ink);
		background-size: 100% 100%;
	}

	:global(:root[data-theme='dark']) .section-link:hover {
		color: var(--on-highlight);
	}

	.actions {
		justify-self: end;
		display: flex;
		align-items: center;
		gap: var(--space-0-5);
	}

	.icon-link {
		display: grid;
		place-items: center;
		width: var(--control-icon);
		height: var(--control-icon);
		margin-right: var(--space-3);
		border-radius: var(--radius-large);
		color: var(--ink);
		opacity: 0.7;
		transition:
			opacity var(--duration-base) ease-out,
			background-color var(--duration-base) ease-out;
	}

	.icon-link:hover {
		opacity: 1;
		color: var(--ink);
		background: color-mix(in srgb, var(--ink) 6%, transparent);
	}

	/* On a phone the download key keeps only its icon and the bar tightens, so it fits a 320px screen. */
	@media (max-width: 480px) {
		.download-label {
			display: none;
		}

		.nav-outer {
			padding: var(--space-2) var(--space-2) 0;
		}

		.nav {
			gap: var(--space-2);
			padding-left: var(--space-3);
		}

		.icon-link {
			margin-right: var(--space-1);
		}
	}

	@media (max-width: 900px) {
		.section-links {
			grid-column: 1 / -1;
			grid-row: 2;
			flex-wrap: wrap;
			justify-content: center;
			gap: var(--space-2) var(--space-5);
			padding-bottom: var(--space-1);
		}

		.nav {
			grid-template-columns: 1fr auto;
		}
	}
</style>
