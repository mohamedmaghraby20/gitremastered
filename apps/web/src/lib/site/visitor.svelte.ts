/**
 * visitor.svelte.ts
 * The visitor's system, Mac chip and whether they are on a phone or tablet, shared by every
 * download button on the page. Prerendered HTML starts with Windows on a computer;
 * detectVisitor() corrects it in the browser right after load.
 */

import type { MacChip, SystemName } from './links.ts';
import { detectMacChip, detectSystem, isPhoneOrTablet } from './visitor-system.ts';

export const visitor = $state<{ system: SystemName; macChip: MacChip; isOnPhone: boolean }>({
	system: 'Windows',
	macChip: 'unknown',
	isOnPhone: false
});

/**
 * Reads the device and system, then the Mac chip when it is a Mac. Runs once, in the browser.
 * Inputs: none (reads window.navigator and document). Output: none; updates `visitor`.
 */
export async function detectVisitor(): Promise<void> {
	visitor.isOnPhone = isPhoneOrTablet(window.navigator.userAgent, window.navigator.maxTouchPoints);
	visitor.system = detectSystem({ navigator: window.navigator });
	if (visitor.system === 'macOS' && !visitor.isOnPhone) {
		visitor.macChip = await detectMacChip({ navigator: window.navigator, document });
	}
}
