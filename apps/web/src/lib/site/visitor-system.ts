/**
 * visitor-system.ts
 * Works out the visitor's system (Windows, macOS, Linux) and, on a Mac, its chip,
 * so the download button can give the right file with one click.
 *
 * The chip check is a best guess (checked 2026-12-05, see docs/SPEC-website.md):
 * - Chrome, Edge and Opera report the processor type through User-Agent Client Hints ("arm" on Apple chips).
 * - Firefox (and Chrome without the hint) show the graphics chip's name, e.g. "Apple M2" on Apple chips.
 *   Safari hides it behind "Apple GPU" on every Mac, Intel ones too, so that answer means "unknown".
 * Privacy settings and extensions can hide both, so the answer can be "unknown".
 */

import type { MacChip, SystemName } from './links.ts';

/**
 * Tells whether the visitor is on a phone or tablet, where the desktop app can't be installed.
 * iPads in desktop mode say "Macintosh", so a Mac that reports a touch screen counts as a tablet.
 * @param userAgent - navigator.userAgent
 * @param touchPoints - navigator.maxTouchPoints (0 on a computer without a touch screen)
 * @returns true for phones and tablets
 */
export function isPhoneOrTablet(userAgent: string, touchPoints: number): boolean {
	if (/iphone|ipad|ipod|android|mobile/i.test(userAgent)) {
		return true;
	}
	return /macintosh/i.test(userAgent) && touchPoints > 1;
}

/**
 * Reads the system from the browser's platform text or user agent.
 * @param platformText - navigator.userAgentData.platform when there is one, else navigator.userAgent
 * @returns the system; Windows when nothing matches, since most visitors use it
 */
export function systemFromPlatformText(platformText: string): SystemName {
	if (/mac/i.test(platformText) && !/iphone|ipad/i.test(platformText)) {
		return 'macOS';
	}
	if (/linux|x11/i.test(platformText) && !/android/i.test(platformText)) {
		return 'Linux';
	}
	return 'Windows';
}

/**
 * Reads the Mac chip from the processor type a Chromium browser reports.
 * @param architecture - the "architecture" client hint, e.g. "arm" or "x86"
 * @returns the chip, or "unknown" for anything else
 */
export function chipFromArchitecture(architecture: string): MacChip {
	if (architecture === 'arm') {
		return 'apple';
	}
	if (architecture === 'x86') {
		return 'intel';
	}
	return 'unknown';
}

/**
 * Reads the Mac chip from the graphics chip's name.
 * @param rendererName - the WebGL renderer name, e.g. "Apple M2", "Apple GPU" (Safari) or "Intel Iris Plus Graphics"
 * @returns the chip, or "unknown" when the name gives no clue
 */
export function chipFromGraphicsName(rendererName: string): MacChip {
	if (/Apple M\d/.test(rendererName)) {
		return 'apple';
	}
	if (/Intel|AMD|Radeon/.test(rendererName)) {
		return 'intel';
	}
	return 'unknown';
}

/** The parts of the browser the checks read; the real navigator and document fit this shape. */
type BrowserParts = {
	navigator: Navigator & {
		userAgentData?: {
			platform?: string;
			getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string }>;
		};
	};
	document: Document;
};

/**
 * Finds the visitor's system in the browser.
 * @param browser - the navigator to read
 * @returns the system
 */
export function detectSystem(browser: Pick<BrowserParts, 'navigator'>): SystemName {
	const platformText = browser.navigator.userAgentData?.platform || browser.navigator.userAgent;
	return systemFromPlatformText(platformText);
}

/**
 * Guesses which chip this Mac has: first the processor type, then the graphics chip's name.
 * @param browser - the navigator and document to read
 * @returns the chip, or "unknown" when neither check answers
 */
export async function detectMacChip(browser: BrowserParts): Promise<MacChip> {
	try {
		const getHints = browser.navigator.userAgentData?.getHighEntropyValues;
		if (getHints) {
			const hints = await getHints.call(browser.navigator.userAgentData, ['architecture']);
			const chip = chipFromArchitecture(hints.architecture ?? '');
			if (chip !== 'unknown') {
				return chip;
			}
		}
		const graphics = browser.document.createElement('canvas').getContext('webgl');
		if (!graphics) {
			return 'unknown';
		}
		const debugInfo = graphics.getExtension('WEBGL_debug_renderer_info');
		const rendererParameter = debugInfo ? debugInfo.UNMASKED_RENDERER_WEBGL : graphics.RENDERER;
		const rendererName = String(graphics.getParameter(rendererParameter));
		graphics.getExtension('WEBGL_lose_context')?.loseContext();
		return chipFromGraphicsName(rendererName);
	} catch {
		return 'unknown';
	}
}
