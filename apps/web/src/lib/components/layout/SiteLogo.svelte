<!--
  SiteLogo.svelte
  The horizontal logo, in its light or dark version to match the theme (docs/assets/logo).
  Both images are in the page; CSS shows the one that fits, so there is no flash on theme change.
  Props: height (in px, default 26).
-->
<script lang="ts">
	let { height = 26 }: { height?: number } = $props();

	// The logo drawing is 1510 by 256, so its width follows from the height.
	let width = $derived(Math.round((height * 1510) / 256));
</script>

<span class="logo" style:--logo-height={`${height}px`}>
	<img
		class="for-light"
		src="/logo/gitremastered-horizontal.svg"
		alt="GitRemastered"
		{width}
		{height}
	/>
	<img
		class="for-dark"
		src="/logo/gitremastered-horizontal-dark.svg"
		alt="GitRemastered"
		{width}
		{height}
	/>
</span>

<style>
	.logo img {
		display: block;
		height: var(--logo-height);
		width: auto;
	}

	.for-dark {
		display: none !important;
	}

	:global(:root[data-theme='dark']) .for-dark {
		display: block !important;
	}

	:global(:root[data-theme='dark']) .for-light {
		display: none !important;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme])) .for-dark {
			display: block !important;
		}

		:global(:root:not([data-theme])) .for-light {
			display: none !important;
		}
	}
</style>
