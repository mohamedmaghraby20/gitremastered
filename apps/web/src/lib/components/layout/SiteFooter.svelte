<!--
  SiteFooter.svelte
  The bottom of every page: logo, license and privacy line, and outside links.
-->
<script lang="ts">
	import SiteLogo from './SiteLogo.svelte';
	import { proGitUrl, releasesUrl, repositoryUrl } from '$lib/site/links';
</script>

<footer class="page-column footer">
	<SiteLogo height={28} />
	<p class="note">MIT license. This site collects no data and sets no cookies.</p>
	<ul class="links">
		<li><a href={repositoryUrl}>GitHub</a></li>
		<li><a href={releasesUrl}>Releases</a></li>
		<li><a href={proGitUrl}>Pro Git book</a></li>
	</ul>
</footer>

<style>
	.footer {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-4);
		padding-block: var(--space-10) var(--space-12);
		font-size: var(--type-small-size);
		color: var(--ink-muted);
	}

	.note {
		margin: 0;
	}

	.links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-5);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.links a {
		color: var(--ink-muted);
	}

	.links a:hover {
		color: var(--ink);
	}
</style>
