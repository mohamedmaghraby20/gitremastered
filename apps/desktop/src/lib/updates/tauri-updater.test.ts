/**
 * tauri-updater.test.ts
 * Tests for trackDownloadPercent, which turns the updater plugin's byte counts into a percent.
 */

import { describe, expect, it, vi } from 'vitest';
import { trackDownloadPercent } from './tauri-updater';

// The plugins need the app window; these tests only use the pure percent function.
vi.mock('@tauri-apps/plugin-updater', () => ({ check: vi.fn() }));
vi.mock('@tauri-apps/plugin-process', () => ({ relaunch: vi.fn() }));
vi.mock('@tauri-apps/api/core', () => ({ invoke: vi.fn() }));

describe('trackDownloadPercent', () => {
	it('adds up the chunks against the size', () => {
		const percents: (number | null)[] = [];
		const handleEvent = trackDownloadPercent((percent) => percents.push(percent));
		handleEvent({ event: 'Started', data: { contentLength: 200 } });
		handleEvent({ event: 'Progress', data: { chunkLength: 50 } });
		handleEvent({ event: 'Progress', data: { chunkLength: 150 } });
		handleEvent({ event: 'Finished' });
		expect(percents).toEqual([0, 25, 100, 100]);
	});

	it('reports null while the size is unknown', () => {
		const percents: (number | null)[] = [];
		const handleEvent = trackDownloadPercent((percent) => percents.push(percent));
		handleEvent({ event: 'Started', data: {} });
		handleEvent({ event: 'Progress', data: { chunkLength: 50 } });
		expect(percents).toEqual([null, null]);
	});
});
