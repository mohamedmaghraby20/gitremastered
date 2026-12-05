/**
 * visitor-system.test.ts
 * Checks how the website reads the visitor's system and Mac chip, and which file each one downloads.
 */

import { describe, expect, it } from 'vitest';
import { releaseFileFor, releaseFiles } from './links.ts';
import {
	chipFromArchitecture,
	chipFromGraphicsName,
	isPhoneOrTablet,
	systemFromPlatformText
} from './visitor-system.ts';

describe('isPhoneOrTablet', () => {
	it('spots phones and tablets, including iPads that say Macintosh', () => {
		expect(isPhoneOrTablet('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 5)).toBe(true);
		expect(isPhoneOrTablet('Mozilla/5.0 (Linux; Android 15) Mobile', 5)).toBe(true);
		expect(isPhoneOrTablet('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe(true);
	});

	it('leaves computers alone', () => {
		expect(isPhoneOrTablet('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe(false);
		expect(isPhoneOrTablet('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 0)).toBe(false);
	});
});

describe('systemFromPlatformText', () => {
	it('reads the three desktop systems', () => {
		expect(systemFromPlatformText('macOS')).toBe('macOS');
		expect(systemFromPlatformText('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')).toBe('macOS');
		expect(systemFromPlatformText('Mozilla/5.0 (X11; Linux x86_64)')).toBe('Linux');
		expect(systemFromPlatformText('Windows')).toBe('Windows');
	});

	it('does not treat phones as desktops', () => {
		expect(systemFromPlatformText('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)')).toBe(
			'Windows'
		);
		expect(systemFromPlatformText('Mozilla/5.0 (Linux; Android 15)')).toBe('Windows');
	});
});

describe('Mac chip', () => {
	it('reads the processor type', () => {
		expect(chipFromArchitecture('arm')).toBe('apple');
		expect(chipFromArchitecture('x86')).toBe('intel');
		expect(chipFromArchitecture('')).toBe('unknown');
	});

	it('reads the graphics chip name', () => {
		expect(chipFromGraphicsName('Apple M2 Pro')).toBe('apple');
		// Safari says "Apple GPU" on Intel Macs too, so it tells us nothing.
		expect(chipFromGraphicsName('Apple GPU')).toBe('unknown');
		expect(chipFromGraphicsName('Intel(R) Iris(TM) Plus Graphics')).toBe('intel');
		expect(chipFromGraphicsName('WebKit WebGL')).toBe('unknown');
	});

	it('downloads the Apple chip file unless the check says Intel', () => {
		expect(releaseFileFor('macOS', 'unknown')).toBe(releaseFiles.macAppleChip);
		expect(releaseFileFor('macOS', 'apple')).toBe(releaseFiles.macAppleChip);
		expect(releaseFileFor('macOS', 'intel')).toBe(releaseFiles.macIntel);
		expect(releaseFileFor('Linux', 'unknown')).toBe(releaseFiles.linux);
	});
});
