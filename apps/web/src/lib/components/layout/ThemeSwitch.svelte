<!--
  ThemeSwitch.svelte
  The sun and moon button in the nav. Starts from the computer's setting, saves the visitor's choice,
  and sets <html data-theme>, which tokens.css follows.
-->
<script lang="ts">
	import { onMount } from 'svelte';

	let isDark = $state(false);

	/**
	 * Reads the theme the page shows right now: the saved choice, or else the computer's setting.
	 * @returns true when the page is dark
	 */
	function isPageDark(): boolean {
		const chosenTheme = document.documentElement.dataset.theme;
		if (chosenTheme) {
			return chosenTheme === 'dark';
		}
		return window.matchMedia('(prefers-color-scheme: dark)').matches;
	}

	onMount(() => {
		isDark = isPageDark();
	});

	/**
	 * Flips the theme, saves it for next time and applies it to the page.
	 * Reads the current theme at click time, because the computer may have switched since the page loaded.
	 */
	function toggleTheme(): void {
		isDark = !isPageDark();
		const theme = isDark ? 'dark' : 'light';
		document.documentElement.dataset.theme = theme;
		try {
			localStorage.setItem('theme', theme);
		} catch {
			// Storage can be blocked; the theme still changes for this visit.
		}
	}
</script>

<button
	type="button"
	class="icon-button"
	onclick={toggleTheme}
	aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
	title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
>
	{#if isDark}
		<svg
			width="18"
			height="18"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.6"
			stroke-linecap="round"
			aria-hidden="true"
		>
			<circle cx="12" cy="12" r="4.5" />
			<path
				d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"
			/>
		</svg>
	{:else}
		<svg
			width="18"
			height="18"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.6"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />
		</svg>
	{/if}
</button>

<style>
	.icon-button {
		display: grid;
		place-items: center;
		width: var(--control-icon);
		height: var(--control-icon);
		padding: 0;
		border: 0;
		border-radius: var(--radius-large);
		background: none;
		color: var(--ink);
		opacity: 0.7;
		cursor: pointer;
		transition:
			opacity var(--duration-base) ease-out,
			background-color var(--duration-base) ease-out;
	}

	.icon-button:hover {
		opacity: 1;
		background: color-mix(in srgb, var(--ink) 6%, transparent);
	}
</style>
