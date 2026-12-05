<!--
  SceneLines.svelte
  The drawing behind the hero scene and the closing band: long commit lines that drift across
  the panel, with a few stations on them and one yellow station as HEAD. Decoration only.
  Props: showStations (false behind the closing band, where only the lines are wanted).
-->
<script lang="ts">
	let { showStations = true }: { showStations?: boolean } = $props();

	const laneHeights = [90, 170, 250, 330, 410, 490];

	const lines = laneHeights.map((y, index) => {
		const shift = index % 2 === 0 ? 60 : -60;
		return {
			path: `M-20 ${y} C300 ${y} 420 ${y + shift} 700 ${y + shift} S1000 ${y} 1240 ${y}`,
			isMain: index === 2,
			isDashed: index % 3 === 1
		};
	});

	const stations = laneHeights.flatMap((y, laneIndex) =>
		[0, 1, 2, 3].map((stationIndex) => {
			const x = 120 + stationIndex * 300 + laneIndex * 23;
			const shift = laneIndex % 2 === 0 ? 60 : -60;
			const isOnCurve = x > 300 && x < 1000;
			return {
				x,
				y: isOnCurve ? y + shift * 0.6 : y,
				isHead: laneIndex === 2 && stationIndex === 3
			};
		})
	);
</script>

<svg
	class="scene-lines"
	viewBox="0 0 1200 560"
	preserveAspectRatio="xMidYMid slice"
	aria-hidden="true"
>
	{#each lines as line (line.path)}
		<path d={line.path} class:main={line.isMain} class:dashed={line.isDashed} />
	{/each}
	{#if showStations}
		{#each stations as station (`${station.x}-${station.y}`)}
			<circle cx={station.x} cy={station.y} r="5" class:head={station.isHead} />
		{/each}
	{/if}
</svg>

<style>
	.scene-lines {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	path {
		fill: none;
		stroke: var(--terminal-snippet);
		stroke-width: 2;
	}

	path.main {
		stroke: color-mix(in srgb, var(--terminal-muted) 40%, var(--terminal-bg));
		stroke-width: 3;
	}

	path.dashed {
		stroke-dasharray: 8 8;
	}

	circle {
		fill: var(--terminal-bg);
		stroke: color-mix(in srgb, var(--terminal-muted) 40%, var(--terminal-bg));
		stroke-width: 2;
	}

	circle.head {
		stroke: var(--terminal-prompt);
	}
</style>
