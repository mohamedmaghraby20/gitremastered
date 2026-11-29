/**
 * escape-html.ts
 * Makes text safe to place inside HTML, for the renderers that build HTML strings by hand.
 */

/**
 * Replaces the characters that mean something in HTML.
 * @param text - plain text
 * @returns the text with &, <, > and quotes written as HTML entities
 */
export function escapeHtml(text: string): string {
	return text
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;');
}
