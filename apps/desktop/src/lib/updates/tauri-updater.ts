/**
 * tauri-updater.ts
 * The real updater for the update flow: Tauri's updater plugin checks GitHub and downloads,
 * the process plugin restarts. Kept thin; the flow's logic is in update-flow.ts.
 */

import { check, type DownloadEvent, type Update } from '@tauri-apps/plugin-updater';
import { relaunch } from '@tauri-apps/plugin-process';
import { getInstallKind } from '$lib/tauri/commands';
import type { FoundUpdate, Updater } from './update-flow';

/**
 * Turns the plugin's download events into a percent, keeping a running total.
 * @param onPercent - gets the percent (0 to 100), or null when the size is unknown
 * @returns the handler to pass to the plugin
 */
export function trackDownloadPercent(
	onPercent: (percent: number | null) => void
): (event: DownloadEvent) => void {
	let totalBytes: number | null = null;
	let downloadedBytes = 0;
	return (event) => {
		if (event.event === 'Started') {
			totalBytes = event.data.contentLength ?? null;
			onPercent(totalBytes === null ? null : 0);
			return;
		}
		if (event.event === 'Progress') {
			downloadedBytes += event.data.chunkLength;
			const percent = totalBytes === null ? null : Math.round((downloadedBytes / totalBytes) * 100);
			onPercent(percent === null ? null : Math.min(percent, 100));
			return;
		}
		onPercent(100);
	};
}

/**
 * Wraps the plugin's found update in the flow's shape.
 * @param update - the plugin's update
 * @returns the flow's FoundUpdate
 */
function toFoundUpdate(update: Update): FoundUpdate {
	return {
		version: update.version,
		notes: update.body ?? '',
		download: (onPercent) => update.download(trackDownloadPercent(onPercent)),
		installAndRestart: async () => {
			// On Windows, install() closes the app and the installer starts it again.
			await update.install();
			await relaunch();
		}
	};
}

/** The updater the app uses. */
export const tauriUpdater: Updater = {
	findInstallKind: getInstallKind,
	check: async () => {
		const update = await check();
		return update === null ? null : toFoundUpdate(update);
	}
};
