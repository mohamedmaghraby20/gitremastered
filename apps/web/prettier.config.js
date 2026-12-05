/**
 * prettier.config.js
 * Settings for Prettier, which formats the code the same way for everyone (`pnpm format`).
 * Same settings as the desktop app, without the Tailwind plugin (the website uses component styles).
 */

/** @type {import("prettier").Config} */
const config = {
	useTabs: true,
	singleQuote: true,
	trailingComma: 'none',
	printWidth: 100,
	plugins: ['prettier-plugin-svelte'],
	overrides: [{ files: '*.svelte', options: { parser: 'svelte' } }]
};

export default config;
