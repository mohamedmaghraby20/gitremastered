<!--
  +layout.svelte (root layout)
  Wraps every page in the app shell: the top bar across the top, the side panel on the left,
  and the page itself on the right. On lesson pages the side panel starts folded to the 56px
  rail; the student can open it (remembered), and reading mode hides it. It never folds by
  itself while the student stays on a page.
  It loads the saved progress (and theme, text size, reduce motion) when the app opens, and
  follows every navigation for the top bar's Back and Forward.
-->
<script lang="ts">
	import '../app.css';
	import { tick, type Snippet } from 'svelte';
	import { page } from '$app/state';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import TopBar from '$lib/components/app-shell/TopBar.svelte';
	import Sidebar from '$lib/components/app-shell/Sidebar.svelte';
	import UpdateBanner from '$lib/components/app-shell/UpdateBanner.svelte';
	import { loadProgress, progress, saveLessonSidebarOpen } from '$lib/stores/progress';
	import { applyTheme } from '$lib/theme/theme';
	import { applyLessonTextSize, applyReducedMotion } from '$lib/settings/display-settings';
	import {
		followNavigation,
		registerScrollArea,
		rememberPageTitle,
		rememberScrollPosition
	} from '$lib/stores/navigation-history';
	import { isNarrowWindow, resolveReadingMode } from '$lib/stores/lesson-view';

	let { children }: { children: Snippet } = $props();

	const currentPath = $derived(page.url.pathname);
	const isLessonPage = $derived(currentPath.startsWith('/lessons/'));

	let windowWidth = $state(1280);
	const isReadingMode = $derived(
		isLessonPage && resolveReadingMode($progress.isReadingMode, isNarrowWindow(windowWidth))
	);
	const sidebarVariant = $derived(isLessonPage && !$progress.isLessonSidebarOpen ? 'rail' : 'full');

	let mainArea: HTMLElement | undefined = $state();

	// Loads saved progress once when the app opens, and applies the saved display settings.
	$effect(() => {
		void loadProgress().then((savedProgress) => {
			applyTheme(savedProgress.theme);
			applyLessonTextSize(savedProgress.lessonTextSize);
			applyReducedMotion(savedProgress.isMotionReduced);
		});
	});

	// The main area is the scrolling element of every page that has no scroll area of its own.
	$effect(() => {
		if (mainArea === undefined) {
			return;
		}
		return registerScrollArea(mainArea);
	});

	// Just before leaving a page, remember where it was scrolled to.
	beforeNavigate(() => {
		rememberScrollPosition();
	});

	// After each navigation, record it and, once the new page has set its title, its name.
	afterNavigate((navigation) => {
		const url = `${page.url.pathname}${page.url.search}`;
		followNavigation(navigation.type, url, navigation.delta);
		void tick().then(() => rememberPageTitle(document.title));
	});

	/**
	 * Opens or folds the side panel on lesson pages (the student's choice is saved).
	 * @param isOpen - true to show the full panel, false to fold it to the rail
	 */
	function setLessonSidebarOpen(isOpen: boolean): void {
		void saveLessonSidebarOpen(isOpen);
	}
</script>

<svelte:window bind:innerWidth={windowWidth} />

<!-- Exactly the window height: the top bar stays put and each page scrolls inside <main>. -->
<div class="flex h-screen flex-col">
	<TopBar {currentPath} />
	<UpdateBanner />
	<div class="flex min-h-0 flex-1">
		{#if !isReadingMode}
			<Sidebar
				{currentPath}
				variant={sidebarVariant}
				canFold={isLessonPage}
				onfoldchange={setLessonSidebarOpen}
			/>
		{/if}
		<!-- tabindex -1: the update banner moves focus here when it closes. -->
		<main
			bind:this={mainArea}
			tabindex="-1"
			class="min-h-0 min-w-0 flex-1 overflow-y-auto focus:outline-none"
		>
			{@render children()}
		</main>
	</div>
</div>
