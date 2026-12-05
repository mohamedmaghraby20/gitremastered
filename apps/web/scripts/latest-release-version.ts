/**
 * latest-release-version.ts
 * Finds the version of the newest published GitHub release when the website is built, so the
 * download buttons link to that release's real file names (for example GitRemastered_1.0.0_x64-setup.exe).
 * Drafts are skipped by GitHub's "latest" address, so the links never point at unpublished files.
 */

import { readFileSync } from 'node:fs';
import process from 'node:process';

const latestReleaseAddress =
	'https://api.github.com/repos/mohamedmaghraby20/gitremastered/releases/latest';

/**
 * Reads the desktop app's own version, used when GitHub cannot be reached.
 * @returns the version from apps/desktop/package.json, for example "1.0.0"
 */
function readDesktopAppVersion(): string {
	const packageFileAddress = new URL('../../desktop/package.json', import.meta.url);
	const desktopPackage = JSON.parse(readFileSync(packageFileAddress, 'utf8')) as {
		version: string;
	};
	return desktopPackage.version;
}

/**
 * Asks GitHub for the newest published release and returns its version without the leading "v".
 * Falls back to the desktop app's version (with a warning) when GitHub is down or rate limits the build.
 * A GITHUB_TOKEN in the environment, if set, raises GitHub's limit for shared build machines.
 * @returns the release version, for example "1.0.0"
 */
export async function fetchLatestReleaseVersion(): Promise<string> {
	const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
	if (process.env.GITHUB_TOKEN) {
		headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
	}
	try {
		const response = await fetch(latestReleaseAddress, {
			headers,
			signal: AbortSignal.timeout(5000)
		});
		if (!response.ok) {
			throw new Error(`GitHub answered ${response.status}`);
		}
		const release = (await response.json()) as { tag_name: string };
		return release.tag_name.replace(/^v/, '');
	} catch (error) {
		const fallbackVersion = readDesktopAppVersion();
		const reason = error instanceof Error ? error.message : String(error);
		console.warn(
			`Could not read the latest release (${reason}); download links use version ${fallbackVersion}.`
		);
		return fallbackVersion;
	}
}
