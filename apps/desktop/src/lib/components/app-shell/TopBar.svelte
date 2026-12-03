<!--
  TopBar.svelte
  The 56px bar across the top of every screen (docs/DESIGN.md "Layout"): the wordmark (goes
  Home), Back and Forward through every page visited (Alt+← / Alt+→, the mouse's side buttons),
  the search box (opens the quick search panel; Ctrl+K or Cmd+K from anywhere), the light /
  dark theme switch, and Settings.
  Input: currentPath, the path of the page on screen (to mark Settings when it is open).
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { isLinkActive } from '$lib/navigation/navigation-links';
	import { isInsideTerminal, isSearchShortcut } from '$lib/navigation/keyboard-shortcuts';
	import { findNeighbour, navigationHistory, travel } from '$lib/stores/navigation-history';
	import SearchPanel from '$lib/components/search/SearchPanel.svelte';
	import ThemeToggle from './ThemeToggle.svelte';
	import logoForLightTheme from '$lib/assets/logo/gitremastered-horizontal.svg';
	import logoForDarkTheme from '$lib/assets/logo/gitremastered-horizontal-dark.svg';

	let { currentPath }: { currentPath: string } = $props();

	const isSettingsOpen = $derived(isLinkActive(currentPath, '/settings'));
	let isSearchPanelOpen = $state(false);

	/** Back and Forward: how far each moves, its arrow, and the page it leads to (or null). */
	const historyButtons = $derived([
		{
			steps: -1,
			label: 'Back',
			arrowPath: 'm15 18-6-6 6-6',
			shortcut: 'Alt ←',
			target: findNeighbour($navigationHistory, -1)
		},
		{
			steps: 1,
			label: 'Forward',
			arrowPath: 'm9 18 6-6-6-6',
			shortcut: 'Alt →',
			target: findNeighbour($navigationHistory, 1)
		}
	]);

	/**
	 * Names a Back or Forward button's destination, for its tooltip and screen readers.
	 * @param label - "Back" or "Forward"
	 * @param targetTitle - the destination page's name, or null at the end of the history
	 * @returns e.g. "Back to Course map", or just "Back" when there is nowhere to go
	 */
	function describeHistoryButton(label: string, targetTitle: string | null): string {
		if (targetTitle === null) {
			return label;
		}
		return `${label} to ${targetTitle === '' ? 'the last page' : targetTitle}`;
	}

	/**
	 * Handles the window's shortcuts: search, and Alt+arrows for Back / Forward. Alt+arrows do
	 * nothing inside the terminal, where they move the cursor by a word.
	 * @param keyEvent - any key press in the window
	 */
	function handleWindowKeydown(keyEvent: KeyboardEvent): void {
		if (isSearchShortcut(keyEvent)) {
			keyEvent.preventDefault();
			isSearchPanelOpen = true;
			return;
		}
		const isHistoryKey =
			keyEvent.altKey && (keyEvent.key === 'ArrowLeft' || keyEvent.key === 'ArrowRight');
		if (!isHistoryKey || isInsideTerminal(keyEvent.target)) {
			return;
		}
		keyEvent.preventDefault();
		travel(keyEvent.key === 'ArrowLeft' ? -1 : 1);
	}

	/** The mouse's side buttons: back is button 3, forward is button 4. */
	const mouseBackButton = 3;
	const mouseForwardButton = 4;

	/**
	 * Tells whether a mouse event comes from a side button.
	 * @param mouseEvent - a mouse button event
	 * @returns true for the back or forward side button
	 */
	function isSideButton(mouseEvent: MouseEvent): boolean {
		return mouseEvent.button === mouseBackButton || mouseEvent.button === mouseForwardButton;
	}

	/**
	 * Stops the window's own side-button navigation when the button goes down, so one press
	 * moves one page (WebView2 would otherwise go back as well, moving two pages).
	 * @param mouseEvent - any mouse button pressed in the window
	 */
	function handleWindowMousedown(mouseEvent: MouseEvent): void {
		if (isSideButton(mouseEvent)) {
			mouseEvent.preventDefault();
		}
	}

	/**
	 * Lets the mouse's side buttons go Back and Forward through the app's own history.
	 * @param mouseEvent - any mouse button released in the window
	 */
	function handleWindowMouseup(mouseEvent: MouseEvent): void {
		if (!isSideButton(mouseEvent)) {
			return;
		}
		mouseEvent.preventDefault();
		travel(mouseEvent.button === mouseBackButton ? -1 : 1);
	}

	/** Opens the quick search panel from the search box. */
	function openSearchPanel(): void {
		isSearchPanelOpen = true;
	}

	/** Closes the quick search panel. */
	function closeSearchPanel(): void {
		isSearchPanelOpen = false;
	}
</script>

<svelte:window
	onkeydown={handleWindowKeydown}
	onmousedown={handleWindowMousedown}
	onmouseup={handleWindowMouseup}
/>

<header class="flex h-14 shrink-0 items-center gap-3 border-b bg-surface px-5">
	<!-- The logo goes Home. Only one of the two images shows, picked by the theme (styles below). -->
	<a href={resolve('/')} class="mr-2 shrink-0 rounded-medium">
		<img src={logoForLightTheme} alt="GitRemastered" class="logo-for-light-theme h-7 w-auto" />
		<img src={logoForDarkTheme} alt="GitRemastered" class="logo-for-dark-theme h-7 w-auto" />
	</a>

	<div class="flex gap-0.5">
		{#each historyButtons as button (button.label)}
			{@const description = describeHistoryButton(button.label, button.target?.title ?? null)}
			<button
				type="button"
				onclick={() => travel(button.steps)}
				disabled={button.target === null}
				aria-label={description}
				title={`${description} (${button.shortcut})`}
				class="grid size-8 cursor-pointer place-items-center rounded-medium text-ink-muted transition-colors duration-(--duration-fast) hover:bg-surface-sunken hover:text-ink active:scale-95 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent"
			>
				<svg
					class="size-4"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<path d={button.arrowPath} />
				</svg>
			</button>
		{/each}
	</div>

	<button
		type="button"
		onclick={openSearchPanel}
		aria-haspopup="dialog"
		class="type-small mx-auto flex h-7.5 max-w-140 flex-1 cursor-pointer items-center justify-between gap-2 rounded-medium border bg-surface-sunken pr-1.5 pl-3 text-ink-muted"
	>
		Search lessons, commands, terms
		<kbd
			class="type-label-mono-small rounded-small border border-b-2 border-border-strong bg-surface px-1 text-ink-muted"
		>
			Ctrl K
		</kbd>
	</button>

	<ThemeToggle />

	<a
		href={resolve('/settings')}
		aria-current={isSettingsOpen ? 'page' : undefined}
		class={[
			'type-small px-2.5 py-1.5',
			isSettingsOpen ? 'font-semibold text-ink' : 'text-ink-muted hover:text-ink'
		]}
	>
		Settings
	</a>
</header>

<SearchPanel isOpen={isSearchPanelOpen} onclose={closeSearchPanel} />

<style>
	/*
	 * The logo guide says to use the -dark logo on dark backgrounds. The dark theme is either
	 * chosen (data-theme="dark") or follows the computer when no theme is chosen.
	 */
	.logo-for-dark-theme {
		display: none;
	}

	:global([data-theme='dark']) .logo-for-light-theme {
		display: none;
	}

	:global([data-theme='dark']) .logo-for-dark-theme {
		display: block;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme])) .logo-for-light-theme {
			display: none;
		}

		:global(:root:not([data-theme])) .logo-for-dark-theme {
			display: block;
		}
	}

	/*
	 * Windows high contrast paints the bar in its own colors but leaves images as they are, so
	 * the logo follows the contrast theme, not the app theme (accessibility audit, 2026-12-03).
	 */
	@media (forced-colors: active) and (prefers-color-scheme: dark) {
		:global(:root) .logo-for-light-theme {
			display: none;
		}

		:global(:root) .logo-for-dark-theme {
			display: block;
		}
	}

	@media (forced-colors: active) and (prefers-color-scheme: light) {
		:global(:root) .logo-for-light-theme {
			display: block;
		}

		:global(:root) .logo-for-dark-theme {
			display: none;
		}
	}
</style>
