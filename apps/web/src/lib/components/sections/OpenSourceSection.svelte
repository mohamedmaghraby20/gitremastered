<!--
  OpenSourceSection.svelte
  "Built in the open": a dashed draft card that inks in on hover, with Star on GitHub,
  How to contribute, and the three commands that run the app from source.
-->
<script lang="ts">
	import GitHubIcon from '../icons/GitHubIcon.svelte';
	import { contributingUrl, repositoryUrl } from '$lib/site/links';

	const sourceCommands = [
		'git clone https://github.com/mohamedmaghraby20/gitremastered',
		'pnpm install',
		'pnpm tauri dev'
	];
</script>

<section id="open" class="page-column open-section" aria-labelledby="open-heading">
	<div class="open-card draft">
		<div class="explanation">
			<span class="status">git status: open source, MIT license</span>
			<h2 id="open-heading" class="display-section">
				Built in the open. <span class="heading-quiet">Read it, fork it, improve it.</span>
			</h2>
			<p class="lead">
				A Rust core with Tauri, screens in Svelte, and every lesson written as Markdown you can fix
				in a pull request.
			</p>
			<div class="actions">
				<a class="key key-primary" href={repositoryUrl}><GitHubIcon />Star on GitHub</a>
				<a class="key key-outline" href={contributingUrl}>How to contribute</a>
			</div>
		</div>
		<pre
			class="commands"
			role="region"
			aria-label="Run the app from source">{#each sourceCommands as command (command)}<span
					class="command"><span class="sign" aria-hidden="true">❯ </span>{command}</span
				>{/each}</pre>
	</div>
</section>

<style>
	.open-section {
		padding-bottom: var(--space-section); /* the course section above already leaves the gap */
	}

	.open-card {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
		gap: var(--space-12);
		align-items: center;
		padding: var(--space-12);
		border-radius: var(--radius-band);
		background: var(--surface);
	}

	.explanation {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.status {
		font-family: var(--type-label-mono-family);
		font-size: var(--type-caption-size);
		color: var(--ink-faint);
	}

	.lead {
		margin: 0;
		font-family: var(--type-lesson-family);
		font-size: var(--type-lesson-size);
		line-height: var(--type-lesson-line-height);
		color: var(--ink-muted);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
	}

	.commands {
		margin: 0;
		padding: var(--space-5);
		border-radius: var(--radius-card);
		background: var(--terminal-bg);
		color: var(--terminal-ink);
		font-family: var(--type-terminal-family);
		font-size: var(--type-caption-size);
		line-height: var(--type-body-line-height);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.command {
		display: block;
	}

	.sign {
		color: var(--terminal-prompt);
	}

	@media (max-width: 900px) {
		.open-card {
			grid-template-columns: minmax(0, 1fr);
			padding: var(--space-6);
		}
	}
</style>
