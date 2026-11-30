/**
 * update-flow.ts
 * The app's update flow, with no screens (docs/SPEC.md 13.2): check once when the app opens,
 * ask before downloading, show the download's percent, then offer "Restart to finish".
 * A Linux .deb cannot update itself, so it gets the file name to install by hand instead.
 *
 * The updater is passed in, so tests use a fake and the real one (tauri-updater.ts) stays thin.
 * Progress and settings are untouched by an update: they live in the app data folder
 * (tauri-plugin-store), which the installer never replaces.
 */

import { get, writable, type Readable } from 'svelte/store';
import type { InstallKind } from '$lib/tauri/commands';

/** A newer version found by the check. */
export type FoundUpdate = {
	version: string;
	notes: string;
	/** Downloads it only; reports the percent, or null when the size is unknown. */
	download: (onPercent: (percent: number | null) => void) => Promise<void>;
	/**
	 * Installs the download and restarts. Separate from download because on Windows
	 * installing closes the app at once, and the student must choose when.
	 */
	installAndRestart: () => Promise<void>;
};

/** What the flow needs from the outside world. */
export type Updater = {
	findInstallKind: () => Promise<InstallKind>;
	/** Resolves to the newer version, or null when this one is the newest. */
	check: () => Promise<FoundUpdate | null>;
};

/** Where the flow is. The banner shows itself only in the states isBannerVisible names. */
export type UpdateState =
	| { kind: 'checking' }
	| { kind: 'up_to_date' }
	| { kind: 'dismissed' }
	| { kind: 'available'; version: string; notes: string }
	| { kind: 'manual_download'; version: string; notes: string; fileName: string }
	| { kind: 'downloading'; version: string; percent: number | null }
	| { kind: 'ready_to_restart'; version: string }
	| { kind: 'failed'; version: string; notes: string };

/** The flow's state and the buttons' actions. */
export type UpdateFlow = {
	state: Readable<UpdateState>;
	checkOnce: () => Promise<void>;
	updateNow: () => Promise<void>;
	later: () => void;
	restart: () => Promise<void>;
};

/** The states in which the banner shows itself. */
const visibleStateKinds = new Set<UpdateState['kind']>([
	'available',
	'manual_download',
	'downloading',
	'ready_to_restart',
	'failed'
]);

/**
 * Says whether the banner shows itself in a state.
 * @param state - the flow's state
 * @returns true when the student has something to see or decide
 */
export function isBannerVisible(state: UpdateState): boolean {
	return visibleStateKinds.has(state.kind);
}

/**
 * A plain version number like "1.1.0" or "1.1.0-rc.2". The version ends up in a link and in
 * a sudo command the student copies, so anything else is refused, even if the updater let it through.
 */
const plainVersionPattern = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

/**
 * Names the .deb file a release carries, as the Tauri bundler names it.
 * @param version - the version, like "1.1.0"
 * @returns the file name, like "GitRemastered_1.1.0_amd64.deb"
 */
export function debFileName(version: string): string {
	return `GitRemastered_${version}_amd64.deb`;
}

/**
 * Creates the update flow around an updater.
 * @param updater - the real updater in the app, a fake in tests
 * @returns the state store and the actions
 */
export function createUpdateFlow(updater: Updater): UpdateFlow {
	const state = writable<UpdateState>({ kind: 'checking' });
	let foundUpdate: FoundUpdate | null = null;
	let hasStartedCheck = false;

	/** Checks GitHub once; any failure (offline included) shows nothing. Later calls do nothing. */
	async function checkOnce(): Promise<void> {
		if (hasStartedCheck) {
			return;
		}
		hasStartedCheck = true;
		try {
			const installKind = await updater.findInstallKind();
			foundUpdate = await updater.check();
			if (foundUpdate === null || !plainVersionPattern.test(foundUpdate.version)) {
				foundUpdate = null;
				state.set({ kind: 'up_to_date' });
				return;
			}
			const { version, notes } = foundUpdate;
			if (installKind === 'linux_deb') {
				state.set({ kind: 'manual_download', version, notes, fileName: debFileName(version) });
				return;
			}
			state.set({ kind: 'available', version, notes });
		} catch {
			// The student is never bothered by update errors.
			state.set({ kind: 'up_to_date' });
		}
	}

	/** Downloads and installs the found version; also "Try again" after a failure. */
	async function updateNow(): Promise<void> {
		const currentKind = get(state).kind;
		const canDownload = currentKind === 'available' || currentKind === 'failed';
		if (foundUpdate === null || !canDownload) {
			return;
		}
		const { version, notes, download } = foundUpdate;
		state.set({ kind: 'downloading', version, percent: null });
		try {
			await download((percent) => state.set({ kind: 'downloading', version, percent }));
			state.set({ kind: 'ready_to_restart', version });
		} catch {
			state.set({ kind: 'failed', version, notes });
		}
	}

	/** Hides the banner until the next launch; nothing is saved. */
	function later(): void {
		state.set({ kind: 'dismissed' });
	}

	/** Installs the downloaded version and restarts the app into it. */
	async function restart(): Promise<void> {
		if (foundUpdate === null || get(state).kind !== 'ready_to_restart') {
			return;
		}
		const { version, notes, installAndRestart } = foundUpdate;
		try {
			await installAndRestart();
		} catch {
			// For example a read-only volume on macOS; "Try again" downloads and installs anew.
			state.set({ kind: 'failed', version, notes });
		}
	}

	return { state: { subscribe: state.subscribe }, checkOnce, updateNow, later, restart };
}
