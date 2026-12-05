<!--
  ClosingSection.svelte
  The closing call on a dark band: "❯ git init your-git-skills" with a blinking cursor,
  the yellow download key and Star on GitHub.
-->
<script lang="ts">
	import SceneLines from '../hero/SceneLines.svelte';
	import DownloadButton from '../download/DownloadButton.svelte';
	import { releasesUrl, repositoryUrl } from '$lib/site/links';
</script>

<section id="download" class="band-outer closing-outer" aria-labelledby="closing-heading">
	<div class="band closing-band on-dark-panel">
		<SceneLines showStations={false} />
		<div class="page-column closing">
			<h2 id="closing-heading" class="display-hero">
				<span class="sign" aria-hidden="true">❯</span>git init
				<span class="no-break">your-git-skills</span><span class="cursor" aria-hidden="true"></span>
			</h2>
			<div class="actions">
				<DownloadButton onDark />
				<a class="key key-outline-on-dark" href={repositoryUrl}>Star on GitHub</a>
			</div>
			<p class="note">
				Needs Git installed · <a href={`${releasesUrl}/latest`}>other systems</a>
			</p>
		</div>
	</div>
</section>

<style>
	.closing-outer {
		padding-bottom: var(--space-3);
	}

	.closing-band {
		position: relative;
		overflow: hidden;
		background: var(--terminal-bg);
		color: var(--terminal-ink);
	}

	.closing {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-6);
		padding-block: var(--space-section);
		text-align: center;
	}

	.sign {
		margin-right: 0.6em;
		color: var(--terminal-prompt);
		text-shadow: 0 0 12px var(--terminal-glow);
	}

	.cursor {
		display: inline-block;
		width: 0.5em;
		height: 0.9em;
		margin-left: var(--space-2);
		vertical-align: -0.08em;
		background: var(--terminal-prompt);
		animation: blink 1s steps(1) 5;
	}

	@keyframes blink {
		50% {
			opacity: 0;
		}
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-3);
	}

	.note {
		margin: 0;
		font-size: var(--type-small-size);
		color: var(--terminal-muted);
	}

	.note a {
		color: var(--terminal-ink);
	}

	@media (prefers-reduced-motion: reduce) {
		.cursor {
			animation: none;
		}
	}

	/* "your-git-skills" never breaks at its hyphens; on small phones the line gets smaller to fit. */
	.no-break {
		white-space: nowrap;
	}

	@media (max-width: 480px) {
		.closing h2 {
			font-size: calc(var(--type-display-section-size) * 0.7);
		}
	}
</style>
