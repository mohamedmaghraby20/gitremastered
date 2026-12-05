/**
 * build-tokens.ts
 * Command-line entry for `pnpm tokens`: reads docs/design/tokens.json and writes tokens.css into
 * both apps. Both get the shared tokens; only the website gets the tokens marked "scope": "website".
 * The conversion itself lives in design-tokens.ts.
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildTokensCss, type DesignTokens, type TokenAudience } from './design-tokens.ts';

const tokensJsonPath = fileURLToPath(
	new URL('../../../../docs/design/tokens.json', import.meta.url)
);
const outputs: { path: string; audience: TokenAudience }[] = [
	{
		path: fileURLToPath(new URL('../../src/lib/styles/tokens.css', import.meta.url)),
		audience: 'app'
	},
	{
		path: fileURLToPath(new URL('../../../web/src/lib/styles/tokens.css', import.meta.url)),
		audience: 'website'
	}
];

/**
 * Reads the tokens, converts them for each app and writes its CSS file.
 * Inputs: none (paths are fixed above). Output: none; prints where each file was written.
 */
function writeTokensCss(): void {
	const tokensJsonText = readFileSync(tokensJsonPath, 'utf8');
	const designTokens = JSON.parse(tokensJsonText) as DesignTokens;
	for (const output of outputs) {
		mkdirSync(dirname(output.path), { recursive: true });
		writeFileSync(output.path, buildTokensCss(designTokens, output.audience));
		console.log(`Wrote ${output.path} (${output.audience})`);
	}
}

writeTokensCss();
