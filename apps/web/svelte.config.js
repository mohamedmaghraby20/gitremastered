/**
 * svelte.config.js
 * Tells SvelteKit how to build the website.
 * We use adapter-static and prerender every page (src/routes/+layout.ts), so the build is a folder
 * of plain HTML, CSS and JavaScript files that any static host can serve (Cloudflare Pages today).
 * See https://svelte.dev/docs/kit/adapter-static
 */

import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	kit: {
		/**
		 * Adds our config files to the TypeScript project SvelteKit generates,
		 * so type checks and ESLint cover them too.
		 */
		typescript: {
			/**
			 * Adds our extra files to the generated tsconfig.
			 * @param {Record<string, unknown>} tsconfig - the tsconfig SvelteKit is about to write
			 */
			config: (tsconfig) => {
				const includedFiles = /** @type {string[]} */ (tsconfig.include);
				includedFiles.push('../*.config.js', '../*.config.ts');
			}
		},
		// 404.html is the page static hosts show for any address that does not exist.
		adapter: adapter({
			fallback: '404.html'
		})
	}
};

export default config;
