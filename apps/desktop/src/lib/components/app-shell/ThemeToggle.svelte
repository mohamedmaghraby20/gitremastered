<!--
  ThemeToggle.svelte
  The small sun / moon button in the top bar: one click switches between the light and the dark
  theme. It uses the same saved setting as the Theme choice in Settings, so both stay in step.
  When Settings is on "System", the button switches to the opposite of what is on screen.
  Inputs: none.
-->
<script lang="ts">
	import { progress, saveThemeChoice } from '$lib/stores/progress';
	import { applyTheme, findOppositeTheme } from '$lib/theme/theme';

	/** True while the computer is set to a dark look; kept up to date while the app runs. */
	let doesSystemPreferDark = $state(false);

	const nextTheme = $derived(findOppositeTheme($progress.theme, doesSystemPreferDark));
	const buttonLabel = $derived(`Switch to ${nextTheme} theme`);

	// Follows the computer's light / dark setting, for students on the "System" choice.
	$effect(() => {
		const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
		doesSystemPreferDark = darkQuery.matches;
		const followChange = (changeEvent: MediaQueryListEvent): void => {
			doesSystemPreferDark = changeEvent.matches;
		};
		darkQuery.addEventListener('change', followChange);
		return () => darkQuery.removeEventListener('change', followChange);
	});

	/** Applies the other theme at once and saves it as the student's choice. */
	function switchTheme(): void {
		applyTheme(nextTheme);
		void saveThemeChoice(nextTheme);
	}
</script>

<button
	type="button"
	onclick={switchTheme}
	aria-label={buttonLabel}
	title={buttonLabel}
	class="grid size-8 cursor-pointer place-items-center rounded-medium text-ink-muted hover:bg-surface-sunken hover:text-ink"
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
		{#if nextTheme === 'dark'}
			<!-- Moon: the click turns the lights down. -->
			<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
		{:else}
			<!-- Sun: the click turns the lights up. -->
			<circle cx="12" cy="12" r="4" />
			<path
				d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
			/>
		{/if}
	</svg>
</button>
