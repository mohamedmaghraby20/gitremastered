/**
 * +layout.ts (root layout settings)
 * Prerenders every page: the build writes plain HTML files ahead of time, so the site needs no server.
 * See https://svelte.dev/docs/kit/page-options#prerender
 */

export const prerender = true;
