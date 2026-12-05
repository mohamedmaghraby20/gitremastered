<!--
  DownloadIcon.svelte
  An arrow dropping into a tray. Inside a .key button the arrow moves down on hover (app.css).
  Props: size (in px, default 16).
-->
<script lang="ts">
	let { size = 16 }: { size?: number } = $props();
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	<g class="download-arrow"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5" /></g>
	<path d="M5 19h14" />
</svg>
