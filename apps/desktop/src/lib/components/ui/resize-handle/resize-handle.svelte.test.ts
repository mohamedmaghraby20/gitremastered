/**
 * resize-handle.svelte.test.ts
 * Component tests for the resize handle between two panels: a labelled, focusable separator
 * that the arrow keys move within its limits, and that double-click resets.
 */

import type { ComponentProps } from 'svelte';
import { page, userEvent } from 'vitest/browser';
import { describe, expect, it, vi } from 'vitest';
import { render as renderComponent } from 'vitest-browser-svelte';
import ResizeHandleHost from './resize-handle-test-host.svelte';

/**
 * Draws the test host and waits one frame, as a student would: the handle reads its position
 * from the screen right after the first frame, and a key pressed before that would race it.
 * @param props - the host's inputs
 */
async function render(props: ComponentProps<typeof ResizeHandleHost>): Promise<void> {
	await renderComponent(ResizeHandleHost, props);
	await new Promise((resolve) => requestAnimationFrame(resolve));
}

describe('ResizeHandle', () => {
	it('is a labelled separator showing the first panel share', async () => {
		await render({ onresize: vi.fn(), onresizeend: vi.fn(), onreset: vi.fn() });

		const handle = page.getByRole('separator', { name: 'Resize the test panels' });
		await expect.element(handle).toHaveAttribute('aria-valuenow', '40');
		await expect.element(handle).toHaveAttribute('aria-orientation', 'vertical');
	});

	it('moves 2% per arrow key and stops at the limits', async () => {
		const onresizeend = vi.fn();
		await render({ onresize: vi.fn(), onresizeend, onreset: vi.fn() });
		const handle = page.getByRole('separator', { name: 'Resize the test panels' });
		(handle.element() as HTMLElement).focus();

		await userEvent.keyboard('{ArrowRight}{ArrowRight}');
		expect(onresizeend).toHaveBeenLastCalledWith(44);

		await userEvent.keyboard('{End}{ArrowRight}');
		expect(onresizeend).toHaveBeenLastCalledWith(70);
	});

	it('stops at its limit and reports when the student keeps pushing past it', async () => {
		const onresizeend = vi.fn();
		const onpushpastlimit = vi.fn();
		await render({
			onresize: vi.fn(),
			onresizeend,
			onreset: vi.fn(),
			onpushpastlimit
		});
		const handle = page.getByRole('separator', { name: 'Resize the test panels' });
		(handle.element() as HTMLElement).focus();

		await userEvent.keyboard('{Home}');
		expect(onresizeend).toHaveBeenLastCalledWith(25);
		expect(onpushpastlimit).not.toHaveBeenCalled();

		await userEvent.keyboard('{ArrowLeft}');
		expect(onresizeend).toHaveBeenLastCalledWith(25);
		expect(onpushpastlimit).toHaveBeenCalledWith('smallest');
	});

	it('asks to go back to the default on double-click', async () => {
		const onreset = vi.fn();
		await render({ onresize: vi.fn(), onresizeend: vi.fn(), onreset });

		await page.getByRole('separator', { name: 'Resize the test panels' }).dblClick();

		expect(onreset).toHaveBeenCalledOnce();
	});

	it('when fixed, resizes nothing and only reports pushes in either direction', async () => {
		const onresizeend = vi.fn();
		const onpushpastlimit = vi.fn();
		await render({
			onresize: vi.fn(),
			onresizeend,
			onreset: vi.fn(),
			onpushpastlimit,
			isFixed: true
		});
		const handle = page.getByRole('separator', { name: 'Resize the test panels' });
		(handle.element() as HTMLElement).focus();

		await userEvent.keyboard('{ArrowLeft}');
		expect(onpushpastlimit).toHaveBeenLastCalledWith('smallest');
		await userEvent.keyboard('{ArrowRight}');
		expect(onpushpastlimit).toHaveBeenLastCalledWith('largest');
		await userEvent.keyboard('{Home}');
		expect(onpushpastlimit).toHaveBeenLastCalledWith('smallest');
		expect(onresizeend).not.toHaveBeenCalled();
	});

	it('when fixed, ignores double-click so no hidden size is reset', async () => {
		const onreset = vi.fn();
		await render({
			onresize: vi.fn(),
			onresizeend: vi.fn(),
			onreset,
			isFixed: true
		});

		await page.getByRole('separator', { name: 'Resize the test panels' }).dblClick();

		expect(onreset).not.toHaveBeenCalled();
	});
});
