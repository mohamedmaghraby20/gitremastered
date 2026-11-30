/**
 * app-version.ts
 * The app's version, read from package.json when the app is built, for Settings → About.
 * (tauri.conf.json, Cargo.toml and the root package.json carry the same number;
 * app-version.test.ts fails when they differ.)
 */

import packageJson from '../../../package.json';

/** The version, like "0.1.0". */
export const appVersion: string = packageJson.version;
