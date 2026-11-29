/**
 * folding-panel.svelte.test.ts
 * Component tests for the lesson screen's folding panel: the header folds it, "only this"
 * calls its own handler, and a folded panel keeps its content (hidden, not removed).
 */

import { page } from 'vitest/browser';
import { createRawSnippet } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import FoldingPanel from './folding-panel.svelte';

/** The panel's content: one paragraph. */
const content = createRawSnippet(() => ({ render: () => '<p>Panel content</p>' }));

describe('FoldingPanel', () => {
	it('folds from its header and says so to screen readers', async () => {
		const ontoggle = vi.fn();
		await render(FoldingPanel, {
			title: 'History',
			summary: '6 commits on main',
			isFolded: false,
			ontoggle,
			onshowonly: () => {},
			children: content
		});

		const header = page.getByRole('button', { name: /^History/ });
		await expect.element(header).toHaveAttribute('aria-expanded', 'true');
		await expect.element(page.getByText('6 commits on main')).toBeVisible();
		await header.click();
		expect(ontoggle).toHaveBeenCalledOnce();
	});

	it('keeps folded content in the page but hidden, and offers "only this"', async () => {
		const onshowonly = vi.fn();
		await render(FoldingPanel, {
			title: 'Terminal',
			summary: '',
			isFolded: true,
			ontoggle: () => {},
			onshowonly,
			children: content
		});

		await expect.element(page.getByText('Panel content')).not.toBeVisible();
		expect(document.body.textContent).toContain('Panel content');
		await page.getByRole('button', { name: 'Show only Terminal' }).click();
		expect(onshowonly).toHaveBeenCalledOnce();
	});
});
