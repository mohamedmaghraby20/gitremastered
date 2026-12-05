<!--
  +layout.svelte (root layout)
  Loads the global styles, preloads the first screen's fonts, finds the visitor's system once in the browser, and wraps every page.
-->
<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { detectVisitor } from '$lib/site/visitor.svelte';
	import type { LayoutProps } from './$types';
	/**
	 * The two fonts the first screen is written in (headline: mono 500, line under it: serif 400).
	 * Preloading them stops the hero text jumping when they replace the fallback font.
	 */
	import headlineFontUrl from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2?url';
	import ledeFontUrl from '@fontsource/source-serif-4/files/source-serif-4-latin-400-normal.woff2?url';

	let { children }: LayoutProps = $props();

	onMount(() => {
		void detectVisitor();
	});
</script>

<svelte:head>
	<link rel="preload" href={headlineFontUrl} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={ledeFontUrl} as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

{@render children()}
