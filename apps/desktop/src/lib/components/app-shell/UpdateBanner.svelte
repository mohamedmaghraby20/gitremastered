<!--
  UpdateBanner.svelte
  A calm banner at the top of the app shell when a newer version is out (docs/SPEC.md 13.2).
  It asks first ("Update now" or "Later"), shows the download's progress while the student keeps
  working, then offers "Restart to finish". A Linux .deb gets a Download link and the
  install command to copy instead. In every other state it shows nothing.
  Styled like GitMissingBanner.

  Accessibility: the live region is always on the page and empty at first, because screen
  readers often skip a live region that appears with its text already in it. When a pressed
  button disappears, focus moves to the banner's next button (or the banner itself), or to the
  page's <main> when the banner closes, so it never falls back to the top of the window.

  Input: flow (optional: the update flow; tests pass one with a fake updater).
-->
<script lang="ts">
	import { tick } from 'svelte';
	import { Button } from '$lib/components/ui/button';
	import { ProgressBar } from '$lib/components/ui/progress-bar';
	import { handleExternalLinkClick } from '$lib/tauri/open-external';
	import {
		createUpdateFlow,
		isBannerVisible,
		type UpdateFlow,
		type UpdateState
	} from '$lib/updates/update-flow';
	import { tauriUpdater } from '$lib/updates/tauri-updater';

	let { flow = createUpdateFlow(tauriUpdater) }: { flow?: UpdateFlow } = $props();

	const updateState = $derived(flow.state);

	let bannerElement: HTMLElement | null = $state(null);

	/**
	 * What the live region says: each new state once (an empty text keeps it quiet), until a
	 * copy result replaces it. Writable, so copyCommand can set it.
	 */
	let announcement = $derived(describeState($updateState));

	// Checked once when the app shell appears, which is once per launch.
	$effect(() => {
		void flow.checkOnce();
	});

	// When the download ends while focus waits on the banner, focus "Restart to finish".
	$effect(() => {
		if ($updateState.kind === 'ready_to_restart' && document.activeElement === bannerElement) {
			void tick().then(focusFirstButton);
		}
	});

	/**
	 * The sentence a state shows and announces.
	 * @param state - the flow's state
	 * @returns the sentence, or an empty text when the banner is hidden
	 */
	function describeState(state: UpdateState): string {
		if (state.kind === 'available' || state.kind === 'manual_download') {
			return `Version ${state.version} is available`;
		}
		if (state.kind === 'downloading') {
			return `Downloading version ${state.version}…`;
		}
		if (state.kind === 'ready_to_restart') {
			return 'Update ready';
		}
		if (state.kind === 'failed') {
			return "The update didn't download.";
		}
		return '';
	}

	/**
	 * The GitHub release page of a version.
	 * @param version - the version, like "1.1.0"
	 * @returns its address
	 */
	function releasePageUrl(version: string): string {
		return `https://github.com/mohamedmaghraby20/gitremastered/releases/tag/v${version}`;
	}

	/** Focuses the banner's first button, or the banner itself when it has none. */
	function focusFirstButton(): void {
		const firstButton = bannerElement?.querySelector('button') ?? null;
		(firstButton ?? bannerElement)?.focus();
	}

	/**
	 * Runs a button's action, then puts focus somewhere sensible, since the button is gone.
	 * @param action - what the button does
	 */
	async function pressAndKeepFocus(action: () => Promise<void> | void): Promise<void> {
		const finished = action();
		await tick();
		if (bannerElement === null) {
			document.querySelector<HTMLElement>('main')?.focus();
		} else {
			focusFirstButton();
		}
		await finished;
	}

	/**
	 * Copies the .deb install command to the clipboard and says whether it worked.
	 * @param command - the command to copy
	 */
	function copyCommand(command: string): void {
		const clipboard = navigator.clipboard as Clipboard | undefined;
		if (clipboard === undefined) {
			announcement = "Couldn't copy. Select the command and copy it yourself.";
			return;
		}
		clipboard
			.writeText(command)
			.then(() => (announcement = 'Command copied'))
			.catch(() => (announcement = "Couldn't copy. Select the command and copy it yourself."));
	}
</script>

{#snippet releaseLink(version: string, text: string)}
	<!-- The release page is on GitHub, not in the app; the click opens the system browser. -->
	<!-- eslint-disable svelte/no-navigation-without-resolve -->
	<a
		href={releasePageUrl(version)}
		target="_blank"
		rel="noreferrer"
		onclick={(event) => handleExternalLinkClick(event, releasePageUrl(version))}
	>
		{text}
	</a>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
{/snippet}

<!-- Polite: read out without interrupting the student. Always present, see the note above. -->
<span role="status" class="sr-only">{announcement}</span>

{#if isBannerVisible($updateState)}
	<section
		bind:this={bannerElement}
		aria-label="App update"
		tabindex="-1"
		class="flex flex-wrap items-center gap-3 border-b bg-surface px-4 py-2 focus:outline-none"
	>
		<span class="size-2.5 shrink-0 rounded-full bg-primary" aria-hidden="true"></span>
		<!-- Hidden from screen readers: the live region above already says it. -->
		<span class="min-w-0 flex-1" aria-hidden="true">{describeState($updateState)}</span>

		{#if $updateState.kind === 'available'}
			{@render releaseLink($updateState.version, "See what's new")}
			<Button onclick={() => pressAndKeepFocus(flow.updateNow)}>Update now</Button>
			<Button variant="ghost" onclick={() => pressAndKeepFocus(flow.later)}>Later</Button>
		{:else if $updateState.kind === 'manual_download'}
			{@const command = `sudo apt install ./${$updateState.fileName}`}
			{@render releaseLink($updateState.version, 'Download')}
			<code>{command}</code>
			<Button variant="secondary" onclick={() => copyCommand(command)}>Copy command</Button>
			<Button variant="ghost" onclick={() => pressAndKeepFocus(flow.later)}>Later</Button>
		{:else if $updateState.kind === 'downloading'}
			<div class="w-48">
				<ProgressBar
					label="Downloading update"
					doneCount={$updateState.percent ?? 0}
					totalCount={100}
					valueText={$updateState.percent === null ? 'Starting' : `${$updateState.percent}%`}
				/>
			</div>
		{:else if $updateState.kind === 'ready_to_restart'}
			<Button onclick={() => pressAndKeepFocus(flow.restart)}>Restart to finish</Button>
		{:else if $updateState.kind === 'failed'}
			<Button variant="secondary" onclick={() => pressAndKeepFocus(flow.updateNow)}>
				Try again
			</Button>
			<Button variant="ghost" onclick={() => pressAndKeepFocus(flow.later)}>Later</Button>
		{/if}
	</section>
{/if}
