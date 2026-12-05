<!--
  MacChooser.svelte
  The "macOS" entry of the other-systems line. It opens a small menu to pick Apple chip or Intel,
  marks the chip the page detected, and closes with Esc or a click outside.
  Props: label ("macOS", or "Other Mac chip" when the visitor is already on a Mac).
-->
<script lang="ts">
	import SystemIcon from '../icons/SystemIcon.svelte';
	import { releaseDownloadUrl, releaseFiles } from '$lib/site/links';
	import { visitor } from '$lib/site/visitor.svelte';

	let { label }: { label: string } = $props();

	let isOpen = $state(false);
	let chooserElement: HTMLElement | undefined = $state();
	let toggleButton: HTMLButtonElement | undefined = $state();

	const choices = [
		{ chip: 'apple', name: 'Apple chip', hint: 'M1 or newer', file: releaseFiles.macAppleChip },
		{ chip: 'intel', name: 'Intel', hint: 'Intel Core processor', file: releaseFiles.macIntel }
	] as const;

	/** Closes the menu when a click lands outside it. */
	function closeOnOutsideClick(event: MouseEvent): void {
		if (isOpen && chooserElement && !chooserElement.contains(event.target as Node)) {
			isOpen = false;
		}
	}

	/** Closes the menu with Esc; if focus was inside it, focus goes back to the macOS button. */
	function closeOnEscape(event: KeyboardEvent): void {
		if (event.key !== 'Escape' || !isOpen) {
			return;
		}
		const focusWasInside = chooserElement?.contains(document.activeElement) ?? false;
		isOpen = false;
		if (focusWasInside) {
			toggleButton?.focus();
		}
	}

	/** Closes the menu when keyboard focus moves out of it with Tab. */
	function closeWhenFocusLeaves(event: FocusEvent): void {
		const nextFocus = event.relatedTarget as Node | null;
		if (nextFocus && chooserElement && !chooserElement.contains(nextFocus)) {
			isOpen = false;
		}
	}
</script>

<svelte:window onclick={closeOnOutsideClick} onkeydown={closeOnEscape} />

<span class="chooser" bind:this={chooserElement} onfocusout={closeWhenFocusLeaves}>
	<button
		bind:this={toggleButton}
		type="button"
		class="system-link"
		aria-expanded={isOpen}
		onclick={() => (isOpen = !isOpen)}
	>
		<SystemIcon system="macOS" size={14} />{label}
		<svg
			width="10"
			height="10"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2.4"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="m6 9 6 6 6-6" />
		</svg>
	</button>
	{#if isOpen}
		<span class="menu">
			<span class="menu-title">Which Mac do you have?</span>
			{#each choices as choice (choice.chip)}
				<a class="choice" href={releaseDownloadUrl(choice.file)} onclick={() => (isOpen = false)}>
					<span class="choice-text">
						<span class="choice-name">{choice.name}</span>
						<span class="choice-hint">{choice.hint}</span>
					</span>
					{#if visitor.macChip === choice.chip}<span class="yours">your Mac</span>{/if}
				</a>
			{/each}
			<span class="menu-note">Not sure? Apple menu, About This Mac, Chip</span>
		</span>
	{/if}
</span>

<style>
	.chooser {
		position: relative;
		display: inline-flex;
	}

	.system-link {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		color: var(--ink-faint);
		cursor: pointer;
		transition: color var(--duration-base) ease-out;
	}

	.system-link:hover {
		color: var(--ink);
	}

	.menu {
		position: absolute;
		top: calc(100% + var(--space-2));
		left: 50%;
		transform: translateX(-50%);
		z-index: 3;
		width: 248px;
		padding: var(--space-2);
		border-radius: var(--radius-control);
		background: var(--surface);
		border: 1px solid var(--border);
		box-shadow: var(--shadow-card);
		display: flex;
		flex-direction: column;
		text-align: left;
	}

	.menu-title,
	.menu-note {
		padding: var(--space-2) var(--space-3) var(--space-2);
		font-size: var(--type-label-mono-size);
		line-height: var(--type-label-mono-line-height);
		color: var(--ink-faint);
	}

	.menu-title {
		font-family: var(--type-label-mono-family);
	}

	.choice {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		padding: var(--space-3);
		border-radius: var(--radius-large);
		text-decoration: none;
		transition: background-color var(--duration-base) ease-out;
	}

	.choice:hover {
		background: color-mix(in srgb, var(--ink) 5%, transparent);
	}

	.choice-text {
		display: flex;
		flex-direction: column;
		gap: var(--space-0-5);
	}

	.choice-name {
		font-size: var(--type-small-size);
		font-weight: 500;
		color: var(--ink);
	}

	.choice-hint {
		font-size: var(--type-label-mono-size);
		color: var(--ink-faint);
	}

	.yours {
		padding: var(--space-0-5) var(--space-2);
		border-radius: var(--radius-medium);
		background: var(--highlight);
		color: var(--on-highlight);
		font-family: var(--type-label-mono-family);
		font-size: var(--type-label-mono-size);
	}
</style>
