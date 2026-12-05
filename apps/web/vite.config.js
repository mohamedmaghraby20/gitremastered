/**
 * vite.config.js
 * Settings for Vite, the tool that serves the website while developing and bundles it for release.
 * Vitest reads the same settings and runs the unit tests next to the code (*.test.ts).
 */

import { defineConfig, searchForWorkspaceRoot } from 'vite';
import { sveltekit } from '@sveltejs/kit/vite';
import process from 'node:process';
import { fetchLatestReleaseVersion } from './scripts/latest-release-version.ts';

export default defineConfig(async () => {
	const latestReleaseVersion = await fetchLatestReleaseVersion();
	return {
		plugins: [sveltekit()],
		// Written into the code at build time; links.ts uses it to name the release files.
		define: {
			__LATEST_RELEASE_VERSION__: JSON.stringify(latestReleaseVersion)
		},
		server: {
			port: 5180,
			fs: {
				// The dev server may read the whole repository, so the course engine can read content/.
				allow: [searchForWorkspaceRoot(process.cwd())]
			}
		}
	};
});
