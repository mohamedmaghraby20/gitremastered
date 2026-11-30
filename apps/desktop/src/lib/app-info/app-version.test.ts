/**
 * app-version.test.ts
 * Checks that the four files carrying the app's version all say the same number
 * (docs/SPEC.md section 13.4). A release with mixed versions would confuse the updater.
 */

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { appVersion } from './app-version';

/**
 * Reads a text file from the desktop app's folder.
 * @param pathFromDesktopApp - the path, relative to apps/desktop
 * @returns the file's text
 */
function readDesktopFile(pathFromDesktopApp: string): string {
	const fileUrl = new URL(`../../../${pathFromDesktopApp}`, import.meta.url);
	return readFileSync(fileUrl, 'utf8');
}

/**
 * Finds the version line of a Cargo.toml's [package] section.
 * @param cargoText - the Cargo.toml text
 * @returns the version, or null when there is none
 */
function readCargoVersion(cargoText: string): string | null {
	const versionMatch = /^version = "([^"]+)"$/m.exec(cargoText);
	return versionMatch === null ? null : versionMatch[1];
}

describe('app version', () => {
	it('is the same in package.json, tauri.conf.json, Cargo.toml and the root package.json', () => {
		const tauriConfig = JSON.parse(readDesktopFile('src-tauri/tauri.conf.json')) as {
			version: string;
		};
		const rootPackage = JSON.parse(readDesktopFile('../../package.json')) as { version: string };
		const cargoVersion = readCargoVersion(readDesktopFile('src-tauri/Cargo.toml'));

		expect(tauriConfig.version).toBe(appVersion);
		expect(cargoVersion).toBe(appVersion);
		expect(rootPackage.version).toBe(appVersion);
	});
});
