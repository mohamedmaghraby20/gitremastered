/**
 * links.ts
 * Every outside address the website points to, in one place: the repository and the release files.
 * Release links use GitHub's "latest/download" address, which always serves the newest release,
 * so the release workflow must upload these files under these exact names (docs/SPEC-website.md).
 */

// The site's own address, for share images. Change it when a custom domain is bought.
export const siteUrl = 'https://gitremastered.pages.dev';

export const repositoryUrl = 'https://github.com/mohamedmaghraby20/gitremastered';
export const releasesUrl = `${repositoryUrl}/releases`;
export const contributingUrl = `${repositoryUrl}/blob/main/CONTRIBUTING.md`;
export const proGitUrl = 'https://git-scm.com/book';

/** The systems the app runs on, as the website names them. */
export type SystemName = 'Windows' | 'macOS' | 'Linux';

/** Which processor a Mac has; "unknown" when the browser does not say. */
export type MacChip = 'apple' | 'intel' | 'unknown';

/** The release file for each download choice. */
export const releaseFiles = {
	windows: 'GitRemastered_x64-setup.exe',
	macAppleChip: 'GitRemastered_aarch64.dmg',
	macIntel: 'GitRemastered_x64.dmg',
	linux: 'GitRemastered_amd64.AppImage'
} as const;

/**
 * Builds the address that downloads one release file straight from GitHub.
 * @param fileName - one of releaseFiles
 * @returns the download address
 */
export function releaseDownloadUrl(fileName: string): string {
	return `${releasesUrl}/latest/download/${fileName}`;
}

/**
 * Picks the release file for a system. An unknown Mac chip gets the Apple chip file,
 * because every Mac Apple has sold since 2023 has one.
 * @param system - the visitor's system
 * @param macChip - the Mac's chip, when the system is macOS
 * @returns the release file name
 */
export function releaseFileFor(system: SystemName, macChip: MacChip): string {
	if (system === 'Windows') {
		return releaseFiles.windows;
	}
	if (system === 'Linux') {
		return releaseFiles.linux;
	}
	return macChip === 'intel' ? releaseFiles.macIntel : releaseFiles.macAppleChip;
}
