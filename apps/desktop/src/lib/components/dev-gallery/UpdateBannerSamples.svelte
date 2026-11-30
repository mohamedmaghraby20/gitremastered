<!--
  UpdateBannerSamples.svelte
  The update banner in each of its visible states, for the dev gallery. Each sample runs the
  real update flow with a fake updater that stops in that state.
-->
<script lang="ts">
	import UpdateBanner from '$lib/components/app-shell/UpdateBanner.svelte';
	import {
		createUpdateFlow,
		type FoundUpdate,
		type UpdateFlow,
		type Updater
	} from '$lib/updates/update-flow';
	import type { InstallKind } from '$lib/tauri/commands';

	/**
	 * Builds a flow around a fake updater that finds version 1.1.0.
	 * @param installKind - how the fake app was installed
	 * @param download - the fake download
	 * @returns the flow, already checked
	 */
	function makeSampleFlow(installKind: InstallKind, download: FoundUpdate['download']): UpdateFlow {
		const updater: Updater = {
			findInstallKind: () => Promise.resolve(installKind),
			check: () =>
				Promise.resolve({
					version: '1.1.0',
					notes: '',
					download,
					installAndRestart: () => Promise.resolve()
				})
		};
		const flow = createUpdateFlow(updater);
		void flow.checkOnce();
		return flow;
	}

	/**
	 * Builds a flow, then presses "Update now" in it once the check is done.
	 * @param download - the fake download
	 * @returns the flow
	 */
	function makeDownloadingFlow(download: FoundUpdate['download']): UpdateFlow {
		const flow = makeSampleFlow('self_updating', download);
		setTimeout(() => void flow.updateNow(), 0);
		return flow;
	}

	const finishedDownload: FoundUpdate['download'] = () => Promise.resolve();

	const samples: { label: string; flow: UpdateFlow }[] = [
		{ label: 'Available', flow: makeSampleFlow('self_updating', finishedDownload) },
		{
			label: 'Downloading',
			flow: makeDownloadingFlow((onPercent) => {
				onPercent(60);
				return new Promise(() => {});
			})
		},
		{ label: 'Ready to restart', flow: makeDownloadingFlow(finishedDownload) },
		{
			label: 'Download failed',
			flow: makeDownloadingFlow(() => Promise.reject(new Error('sample failure')))
		},
		{ label: 'Linux .deb', flow: makeSampleFlow('linux_deb', finishedDownload) }
	];
</script>

<div class="flex flex-col gap-3">
	{#each samples as sample (sample.label)}
		<p class="type-small text-ink-muted">{sample.label}</p>
		<UpdateBanner flow={sample.flow} />
	{/each}
</div>
