<!--
  HeroScene.svelte
  The dark panel under the hero text. It owns the toy repository and plays the hero script:
  each command is typed letter by letter, run, and the three areas and history update. The script
  loops until the visitor clicks into the terminal, which hands them the keyboard.
  With reduce motion on, nothing plays by itself.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import SceneLines from './SceneLines.svelte';
	import ToyTerminal from './ToyTerminal.svelte';
	import ThreeAreas from './ThreeAreas.svelte';
	import HistoryMap from './HistoryMap.svelte';
	import {
		createStartingRepository,
		runToyCommand,
		type TerminalLine
	} from '$lib/playground/toy-repository';
	import { heroScript, suggestNextCommand } from '$lib/playground/hero-script';

	const typingDelayMs = 38; // between letters
	const pauseAfterCommandMs = 700;
	const pauseBeforeLoopMs = 3200;
	const firstLine: TerminalLine = { text: 'Watch, or click here and type.', kind: 'note' };
	const visibleLineCount = 9;

	let repository = $state(createStartingRepository());
	let lines = $state<TerminalLine[]>([firstLine]);
	let input = $state('');
	let isPlaying = $state(false);
	let hasTakenOver = $state(false); // once the visitor types, the script never restarts by itself
	let sceneElement: HTMLElement | undefined = $state();
	let timers: ReturnType<typeof setTimeout>[] = [];

	let suggestion = $derived(suggestNextCommand(repository));

	/** Runs one command and keeps the last few lines on screen. */
	function run(command: string): void {
		const result = runToyCommand(repository, command);
		repository = result.repository;
		lines = [...lines, ...result.output].slice(-visibleLineCount);
		input = '';
	}

	/** Schedules work and remembers the timer, so stopping the script can cancel it. */
	function later(work: () => void, delayMs: number): void {
		timers.push(setTimeout(work, delayMs));
	}

	/** Cancels every step of the script that hasn't happened yet. */
	function stopScript(): void {
		timers.forEach((timer) => clearTimeout(timer));
		timers = [];
	}

	/** Puts the repository back to the start. */
	function resetRepository(): void {
		repository = createStartingRepository();
		lines = [firstLine];
		input = '';
	}

	/** Types one script line letter by letter, runs it, then moves on; loops after the last line. */
	function playLine(index: number): void {
		if (index >= heroScript.length) {
			timers = []; // every earlier step has run, so the list starts fresh for the next loop
			later(() => {
				resetRepository();
				playLine(0);
			}, pauseBeforeLoopMs);
			return;
		}
		const command = heroScript[index];
		for (let letterCount = 1; letterCount <= command.length; letterCount++) {
			later(() => (input = command.slice(0, letterCount)), letterCount * typingDelayMs);
		}
		later(
			() => {
				run(command);
				playLine(index + 1);
			},
			command.length * typingDelayMs + pauseAfterCommandMs
		);
	}

	/** Stops the script so the visitor can type. */
	function takeOver(): void {
		hasTakenOver = true;
		if (isPlaying) {
			stopScript();
			isPlaying = false;
			input = '';
		}
	}

	/** Runs a command the visitor typed or picked. */
	function runByVisitor(command: string): void {
		takeOver();
		run(command);
	}

	/** Starts the lesson over and plays it again. */
	function replay(): void {
		stopScript();
		resetRepository();
		hasTakenOver = false;
		isPlaying = true;
		playLine(0);
	}

	/** Plays the lesson while the scene is on screen and pauses it once it scrolls away. */
	function playWhileVisible(entries: IntersectionObserverEntry[]): void {
		const isVisible = entries.some((entry) => entry.isIntersecting);
		if (isVisible && !isPlaying && !hasTakenOver) {
			isPlaying = true;
			later(() => playLine(0), 900);
		}
		if (!isVisible && isPlaying) {
			stopScript();
			isPlaying = false;
			resetRepository();
		}
	}

	onMount(() => {
		const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (prefersReducedMotion || !sceneElement) {
			return stopScript;
		}
		const visibilityWatcher = new IntersectionObserver(playWhileVisible);
		visibilityWatcher.observe(sceneElement);
		return () => {
			visibilityWatcher.disconnect();
			stopScript();
		};
	});
</script>

<div class="scene on-dark-panel" bind:this={sceneElement}>
	<SceneLines />
	<div class="scene-content">
		<ToyTerminal
			{lines}
			bind:input
			branch={repository.head}
			{isPlaying}
			{suggestion}
			onRun={runByVisitor}
			onTakeOver={takeOver}
			onReplay={replay}
		/>
		<div class="repository-view">
			<ThreeAreas {repository} />
			<HistoryMap {repository} />
			<p class="caption">
				This terminal types a short lesson on its own. Click it to take over; the app runs real Git.
			</p>
		</div>
	</div>
</div>

<style>
	.scene {
		position: relative;
		width: 100%;
		margin-top: var(--space-10);
		border-radius: var(--radius-band);
		overflow: hidden;
		background: var(--terminal-bg);
		box-shadow: inset 0 1px 0 color-mix(in srgb, var(--terminal-ink) 6%, transparent);
	}

	.scene-content {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		gap: var(--space-6);
		padding: var(--space-14) var(--space-12);
		align-items: center;
	}

	.repository-view {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	.caption {
		margin: 0;
		font-size: var(--type-caption-size);
		line-height: var(--type-caption-line-height);
		color: var(--terminal-muted);
		text-align: left;
	}

	@media (max-width: 900px) {
		.scene-content {
			grid-template-columns: minmax(0, 1fr);
			padding: var(--space-6) var(--space-4);
		}
	}
</style>
