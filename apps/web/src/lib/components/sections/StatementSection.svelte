<!--
  StatementSection.svelte
  The one large statement. Its words ink in one by one as it scrolls past, in browsers that support
  scroll-linked animation; elsewhere, and with reduce motion, it is simply shown in full.
  Behind it, faded, are the commands people copy in a panic.
-->
<script lang="ts">
	import { panicCommands } from '$lib/site/landing-copy';

	const statement =
		'Most people learn Git by copying commands until something breaks. Here you learn the model underneath, so you know what each command did and can fix it when it goes wrong.';

	// Each word gets its own slice of the scroll, a little later than the word before it.
	const words = statement.split(' ').map((text, index) => {
		const start = 4 + index * 1.6;
		return { text: `${text} `, range: `entry ${start}% cover ${start + 18}%` };
	});
</script>

<section class="page-column statement-section" aria-label="Why GitRemastered">
	<div class="panic" aria-hidden="true">
		{#each panicCommands as command (command.text)}
			<div class="panic-line" style:padding-left={command.indent} data-text={command.text}></div>
		{/each}
	</div>
	<p class="statement">
		{#each words as word, index (index)}<span class="word" style:animation-range={word.range}>
				{word.text}
			</span>
		{/each}
	</p>
</section>

<style>
	.statement-section {
		position: relative;
		display: flex;
		justify-content: center;
		padding-block: var(--space-section-tall);
	}

	.panic {
		position: absolute;
		inset: var(--space-10) 0;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		font-family: var(--type-code-family);
		font-size: var(--type-body-small-size);
		line-height: 1;
		white-space: pre;
		color: color-mix(in srgb, var(--ink) 9%, transparent);
		mask-image: radial-gradient(ellipse 60% 55% at 50% 50%, transparent 30%, black 75%);
	}

	/*
	 * The faded commands are drawn by CSS, not written as text: they are decoration (WCAG exempts it
	 * from contrast), but contrast checkers such as Lighthouse still flag faded text in the page.
	 */
	.panic-line::before {
		content: attr(data-text);
	}

	/* High Contrast mode would draw the faded commands at full strength, right behind the statement. */
	@media (forced-colors: active) {
		.panic {
			display: none;
		}
	}

	.statement {
		position: relative;
		margin: 0;
		max-width: var(--measure-statement);
		text-align: center;
		font-family: var(--type-display-statement-family);
		font-size: clamp(
			calc(var(--type-display-statement-size) * 0.6),
			3.6vw,
			var(--type-display-statement-size)
		);
		line-height: 1.22;
		letter-spacing: var(--type-display-statement-tracking);
		text-wrap: balance;
	}

	.word {
		color: var(--ink);
	}

	@supports (animation-timeline: view()) {
		.word {
			color: var(--ink-faint);
			animation: ink-in linear both;
			animation-timeline: view();
		}
	}

	@keyframes ink-in {
		to {
			color: var(--ink);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.word {
			animation: none;
			color: var(--ink);
		}
	}
</style>
