<!--
  HeroSection.svelte
  The first screen: the Pro Git pill, the headline, one line, the two actions, the other systems,
  and the scene below them where a terminal types a short lesson on its own.
-->
<script lang="ts">
	import DownloadButton from '../download/DownloadButton.svelte';
	import OtherSystems from '../download/OtherSystems.svelte';
	import HeroScene from './HeroScene.svelte';
	import { proGitUrl, repositoryUrl } from '$lib/site/links';
</script>

<section id="top" class="page-column hero">
	<a class="book-pill" href={proGitUrl}>Built on the Pro Git book</a>
	<h1 class="display-hero headline">
		Learn Git and GitHub <span class="mark">properly</span>, from your first commit to running a
		team repository
	</h1>
	<p class="lede">
		A free desktop course. Read a short lesson, type real commands in a real terminal, and watch
		your repository change as you type.
	</p>
	<div class="actions">
		<DownloadButton />
		<a class="key key-outline" href={repositoryUrl}>View on GitHub</a>
	</div>
	<OtherSystems />
	<HeroScene />
</section>

<style>
	.hero {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-6);
		padding-top: calc(var(--space-12) + var(--space-10));
		text-align: center;
	}

	.book-pill {
		padding: var(--space-2) var(--space-3);
		border: 1.5px dashed var(--border-strong);
		border-radius: var(--radius-pill);
		font-family: var(--type-label-mono-family);
		font-size: var(--type-caption-size);
		color: var(--ink-muted);
		text-decoration: none;
		transition:
			border-color var(--duration-base) ease-out,
			color var(--duration-base) ease-out;
	}

	.book-pill:hover {
		border-style: solid;
		border-color: var(--ink);
		color: var(--ink);
	}

	.headline {
		max-width: var(--measure-heading);
	}

	.lede {
		margin: 0;
		max-width: var(--measure-lede);
		font-family: var(--type-lede-family);
		font-size: var(--type-lede-size);
		line-height: var(--type-lede-line-height);
		color: var(--ink-muted);
		text-wrap: pretty;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-3);
		margin-top: var(--space-1);
	}
</style>
