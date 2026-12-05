<!--
  +error.svelte (404 and other errors)
  Built into 404.html, which static hosts show for any address that does not exist.
-->
<script lang="ts">
	import { page } from '$app/state';
	import SiteNav from '$lib/components/layout/SiteNav.svelte';
	import SiteFooter from '$lib/components/layout/SiteFooter.svelte';
</script>

<svelte:head>
	<title>Page not found · GitRemastered</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<SiteNav />
<main class="page-column not-found">
	<p class="prompt"><span aria-hidden="true">❯</span> git checkout {page.url.pathname}</p>
	<h1 class="display-section">This page isn't in the history</h1>
	<p class="explanation">
		Error {page.status}: the address doesn't match any page. The landing page is one click away.
	</p>
	<a class="key key-primary" href="/">Go to the home page</a>
</main>
<SiteFooter />

<style>
	.not-found {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-6);
		padding-block: var(--space-section);
	}

	.prompt {
		margin: 0;
		font-family: var(--type-terminal-family);
		font-size: var(--type-terminal-size);
		color: var(--ink-faint);
		overflow-wrap: anywhere;
	}

	.prompt span {
		color: var(--ink);
	}

	.explanation {
		margin: 0;
		max-width: var(--measure-lede);
		font-family: var(--type-lesson-family);
		font-size: var(--type-lesson-size);
		line-height: var(--type-lesson-line-height);
		color: var(--ink-muted);
	}
</style>
