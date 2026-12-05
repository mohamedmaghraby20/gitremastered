/**
 * eslint.config.js
 * Settings for ESLint, which finds likely bugs and bad patterns in TypeScript and Svelte (`pnpm lint`).
 * Same rule sets as the desktop app: recommended, with type information; formatting is left to Prettier.
 */

import prettier from 'eslint-config-prettier';
import path from 'node:path';
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';
import svelteConfig from './svelte.config.js';

const gitignorePath = path.resolve(import.meta.dirname, '.gitignore');

export default defineConfig(
	includeIgnoreFile(gitignorePath),
	js.configs.recommended,
	ts.configs.recommendedTypeChecked,
	svelte.configs.recommended,
	prettier,
	svelte.configs.prettier,
	{
		languageOptions: {
			parserOptions: { projectService: true },
			globals: { ...globals.browser, ...globals.node }
		},
		rules: {
			// TypeScript already reports unknown variables, so this rule is off.
			'no-undef': 'off',
			/**
			 * The website's links go to GitHub, to release files and to anchors on the same page,
			 * which resolve() does not apply to. Page-to-page links ("/") need no base path either,
			 * because the site is served from the root of its domain.
			 */
			'svelte/no-navigation-without-resolve': ['error', { ignoreLinks: true }]
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parserOptions: {
				projectService: true,
				extraFileExtensions: ['.svelte'],
				parser: ts.parser,
				svelteConfig
			}
		}
	}
);
