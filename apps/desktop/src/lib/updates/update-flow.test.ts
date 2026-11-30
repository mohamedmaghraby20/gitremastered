/**
 * update-flow.test.ts
 * Tests for the update flow (docs/SPEC.md 13.2) with a fake updater: every state change,
 * offline, a failed download, and that nothing downloads before "Update now".
 */

import { get } from 'svelte/store';
import { describe, expect, it, vi } from 'vitest';
import type { InstallKind } from '$lib/tauri/commands';
import { createUpdateFlow, isBannerVisible, type FoundUpdate, type Updater } from './update-flow';

/**
 * Builds a fake updater. By default it finds version 1.1.0 and downloads in two steps.
 * @param changes - parts of the fake to replace
 * @returns the fake, with spies to check what was called
 */
function makeFakeUpdater(changes: Partial<Updater> = {}) {
	const download = vi.fn((onPercent: (percent: number | null) => void) => {
		onPercent(50);
		onPercent(100);
		return Promise.resolve();
	});
	const installAndRestart = vi.fn(() => Promise.resolve());
	const foundUpdate: FoundUpdate = {
		version: '1.1.0',
		notes: 'Faster terminal',
		download,
		installAndRestart
	};
	const updater: Updater = {
		findInstallKind: (): Promise<InstallKind> => Promise.resolve('self_updating'),
		check: () => Promise.resolve(foundUpdate),
		...changes
	};
	return { updater, download, installAndRestart };
}

describe('createUpdateFlow', () => {
	it('starts in checking', () => {
		const { updater } = makeFakeUpdater();
		const flow = createUpdateFlow(updater);
		expect(get(flow.state).kind).toBe('checking');
	});

	it('shows nothing when there is no newer version', async () => {
		const { updater } = makeFakeUpdater({ check: () => Promise.resolve(null) });
		const flow = createUpdateFlow(updater);
		await flow.checkOnce();
		expect(get(flow.state)).toEqual({ kind: 'up_to_date' });
	});

	it('shows nothing when the check fails, for example offline', async () => {
		const { updater } = makeFakeUpdater({
			check: () => Promise.reject(new Error('network unreachable'))
		});
		const flow = createUpdateFlow(updater);
		await flow.checkOnce();
		expect(get(flow.state)).toEqual({ kind: 'up_to_date' });
	});

	it('asks first: a newer version is available, and nothing is downloaded yet', async () => {
		const { updater, download } = makeFakeUpdater();
		const flow = createUpdateFlow(updater);
		await flow.checkOnce();
		expect(get(flow.state)).toEqual({
			kind: 'available',
			version: '1.1.0',
			notes: 'Faster terminal'
		});
		expect(download).not.toHaveBeenCalled();
	});

	it('Later hides the banner without downloading', async () => {
		const { updater, download } = makeFakeUpdater();
		const flow = createUpdateFlow(updater);
		await flow.checkOnce();
		flow.later();
		expect(get(flow.state)).toEqual({ kind: 'dismissed' });
		expect(download).not.toHaveBeenCalled();
	});

	it('Update now shows the percent while downloading, then asks to restart', async () => {
		const percentsSeen: number[] = [];
		const { updater } = makeFakeUpdater();
		const flow = createUpdateFlow(updater);
		flow.state.subscribe((state) => {
			if (state.kind === 'downloading' && state.percent !== null) {
				percentsSeen.push(state.percent);
			}
		});
		await flow.checkOnce();
		await flow.updateNow();
		expect(percentsSeen).toEqual([50, 100]);
		expect(get(flow.state)).toEqual({ kind: 'ready_to_restart', version: '1.1.0' });
	});

	it('a failed download shows failed, and Try again downloads again', async () => {
		let attempt = 0;
		const download = vi.fn(() => {
			attempt += 1;
			if (attempt === 1) {
				return Promise.reject(new Error('connection reset'));
			}
			return Promise.resolve();
		});
		const { updater } = makeFakeUpdater({
			check: () =>
				Promise.resolve({ version: '1.1.0', notes: '', download, installAndRestart: vi.fn() })
		});
		const flow = createUpdateFlow(updater);
		await flow.checkOnce();
		await flow.updateNow();
		expect(get(flow.state)).toEqual({ kind: 'failed', version: '1.1.0', notes: '' });

		await flow.updateNow();
		expect(download).toHaveBeenCalledTimes(2);
		expect(get(flow.state)).toEqual({ kind: 'ready_to_restart', version: '1.1.0' });
	});

	it('Restart to finish installs the download and restarts the app', async () => {
		const { updater, installAndRestart } = makeFakeUpdater();
		const flow = createUpdateFlow(updater);
		await flow.checkOnce();
		await flow.restart();
		expect(installAndRestart).not.toHaveBeenCalled();
		await flow.updateNow();
		await flow.restart();
		expect(installAndRestart).toHaveBeenCalledOnce();
	});

	it('a Linux .deb gets the manual download with the file name, never the download', async () => {
		const { updater, download } = makeFakeUpdater({
			findInstallKind: () => Promise.resolve<InstallKind>('linux_deb')
		});
		const flow = createUpdateFlow(updater);
		await flow.checkOnce();
		expect(get(flow.state)).toEqual({
			kind: 'manual_download',
			version: '1.1.0',
			notes: 'Faster terminal',
			fileName: 'GitRemastered_1.1.0_amd64.deb'
		});
		await flow.updateNow();
		expect(download).not.toHaveBeenCalled();
	});

	it('a failed install shows failed instead of staying on Restart to finish', async () => {
		const { updater, installAndRestart } = makeFakeUpdater();
		installAndRestart.mockImplementation(() => Promise.reject(new Error('read-only volume')));
		const flow = createUpdateFlow(updater);
		await flow.checkOnce();
		await flow.updateNow();
		await flow.restart();
		expect(get(flow.state)).toEqual({ kind: 'failed', version: '1.1.0', notes: 'Faster terminal' });
	});

	it('shows nothing for a version that is not a plain version number', async () => {
		const { updater } = makeFakeUpdater({
			check: () =>
				Promise.resolve({
					version: '1.1.0; rm -rf ~',
					notes: '',
					download: vi.fn(),
					installAndRestart: vi.fn()
				})
		});
		const flow = createUpdateFlow(updater);
		await flow.checkOnce();
		expect(get(flow.state)).toEqual({ kind: 'up_to_date' });
	});

	it('checks only once, even when asked again', async () => {
		const check = vi.fn(() => Promise.resolve(null));
		const { updater } = makeFakeUpdater({ check });
		const flow = createUpdateFlow(updater);
		await flow.checkOnce();
		await flow.checkOnce();
		expect(check).toHaveBeenCalledOnce();
	});

	it('Update now does nothing before a version is found', async () => {
		const { updater, download } = makeFakeUpdater();
		const flow = createUpdateFlow(updater);
		await flow.updateNow();
		expect(download).not.toHaveBeenCalled();
	});
});

describe('isBannerVisible', () => {
	it('is true only in the states the banner shows', () => {
		expect(isBannerVisible({ kind: 'checking' })).toBe(false);
		expect(isBannerVisible({ kind: 'up_to_date' })).toBe(false);
		expect(isBannerVisible({ kind: 'dismissed' })).toBe(false);
		expect(isBannerVisible({ kind: 'ready_to_restart', version: '1.1.0' })).toBe(true);
		expect(isBannerVisible({ kind: 'downloading', version: '1.1.0', percent: null })).toBe(true);
	});
});
