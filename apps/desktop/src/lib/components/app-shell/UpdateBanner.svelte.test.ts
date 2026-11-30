/**
 * UpdateBanner.svelte.test.ts
 * Component tests for the update banner in each state of the update flow, with a fake updater.
 */

import { page } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { createUpdateFlow, type FoundUpdate, type Updater } from '$lib/updates/update-flow';
import type { InstallKind } from '$lib/tauri/commands';
import UpdateBanner from './UpdateBanner.svelte';

/**
 * Builds a flow around a fake updater that finds version 1.1.0.
 * @param installKind - how the fake app was installed
 * @param download - the fake download
 * @returns the flow
 */
function makeFlow(
	installKind: InstallKind = 'self_updating',
	download: FoundUpdate['download'] = (onPercent) => {
		onPercent(100);
		return Promise.resolve();
	}
) {
	const updater: Updater = {
		findInstallKind: () => Promise.resolve(installKind),
		check: () =>
			Promise.resolve({
				version: '1.1.0',
				notes: '',
				download,
				installAndRestart: vi.fn(() => Promise.resolve())
			})
	};
	return createUpdateFlow(updater);
}

/**
 * Finds the banner. Its text is also in the live region, so text checks look inside the banner.
 * @returns the banner's locator
 */
function banner() {
	return page.getByRole('region', { name: 'App update' });
}

describe('UpdateBanner', () => {
	it('asks first when a newer version is available', async () => {
		await render(UpdateBanner, { flow: makeFlow() });

		await expect.element(banner().getByText('Version 1.1.0 is available')).toBeVisible();
		await expect
			.element(page.getByRole('link', { name: "See what's new" }))
			.toHaveAttribute(
				'href',
				'https://github.com/mohamedmaghraby20/gitremastered/releases/tag/v1.1.0'
			);
		await expect.element(page.getByRole('button', { name: 'Update now' })).toBeVisible();
		await expect.element(page.getByRole('button', { name: 'Later' })).toBeVisible();
	});

	it('Later hides the banner', async () => {
		await render(UpdateBanner, { flow: makeFlow() });

		await page.getByRole('button', { name: 'Later' }).click();

		await expect.element(banner().getByText('Version 1.1.0 is available')).not.toBeInTheDocument();
	});

	it('shows the download percent, then Restart to finish', async () => {
		let finishDownload: () => void = () => {};
		const download: FoundUpdate['download'] = (onPercent) => {
			onPercent(40);
			return new Promise((resolve) => (finishDownload = resolve));
		};
		await render(UpdateBanner, { flow: makeFlow('self_updating', download) });

		await page.getByRole('button', { name: 'Update now' }).click();
		const progressBar = page.getByRole('progressbar', { name: 'Downloading update' });
		await expect.element(progressBar).toHaveAttribute('aria-valuenow', '40');
		await expect.element(progressBar).toHaveAttribute('aria-valuetext', '40%');
		// The pressed button is gone; focus waits on the banner instead of the top of the window.
		expect(document.activeElement?.getAttribute('aria-label')).toBe('App update');

		finishDownload();
		const restartButton = page.getByRole('button', { name: 'Restart to finish' });
		await expect.element(restartButton).toBeVisible();
		await expect.element(page.getByRole('status')).toHaveTextContent('Update ready');
		await expect.element(restartButton).toHaveFocus();
	});

	it('announces the state through a live region that was on the page before it', async () => {
		await render(UpdateBanner, { flow: makeFlow() });

		await expect.element(page.getByRole('status')).toHaveTextContent('Version 1.1.0 is available');
	});

	it('says whether copying the .deb command worked', async () => {
		// Headless Chromium leaves real clipboard writes waiting for a permission; use a stand-in.
		vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
		await render(UpdateBanner, { flow: makeFlow('linux_deb') });

		await page.getByRole('button', { name: 'Copy command' }).click();

		await expect.element(page.getByRole('status')).toHaveTextContent('Command copied');
	});

	it('offers Try again when the download fails', async () => {
		const download: FoundUpdate['download'] = () => Promise.reject(new Error('connection reset'));
		await render(UpdateBanner, { flow: makeFlow('self_updating', download) });

		await page.getByRole('button', { name: 'Update now' }).click();

		await expect.element(banner().getByText("The update didn't download.")).toBeVisible();
		await expect.element(page.getByRole('button', { name: 'Try again' })).toBeVisible();
	});

	it('gives a Linux .deb a download link and the install command to copy', async () => {
		await render(UpdateBanner, { flow: makeFlow('linux_deb') });

		await expect.element(banner().getByText('Version 1.1.0 is available')).toBeVisible();
		await expect
			.element(page.getByRole('link', { name: 'Download' }))
			.toHaveAttribute(
				'href',
				'https://github.com/mohamedmaghraby20/gitremastered/releases/tag/v1.1.0'
			);
		await expect
			.element(page.getByText('sudo apt install ./GitRemastered_1.1.0_amd64.deb'))
			.toBeVisible();
		await expect.element(page.getByRole('button', { name: 'Copy command' })).toBeVisible();
		await expect.element(page.getByRole('button', { name: 'Update now' })).not.toBeInTheDocument();
	});

	it('shows nothing when the app is up to date', async () => {
		const updater: Updater = {
			findInstallKind: () => Promise.resolve<InstallKind>('self_updating'),
			check: () => Promise.resolve(null)
		};
		await render(UpdateBanner, { flow: createUpdateFlow(updater) });

		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(page.getByRole('region', { name: 'App update' }).elements()).toHaveLength(0);
	});
});
