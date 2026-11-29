<!--
  LessonMarkdown.svelte
  Shows one piece of lesson Markdown as HTML, in the lesson's reading styles (lesson-prose.css).
  Links to glossary terms and other lessons (course links) get a hover card after a 400ms
  pause on hover or keyboard focus, every time (see hover-card-intent.ts); it closes 100ms after
  the pointer leaves the link and the card (the pointer can move onto the card), and Esc hides
  it at once. Clicking one opens its destination inside the app; the top bar's Back returns.
  A "Try in terminal" button on a command strip (data-try-command) asks the practice terminal to
  type the command (terminal-requests.ts).
  A copy button on a command strip (data-copy-command) copies that command, says "Copied" and
  announces it to screen readers.

  Inputs: markdown, the text from a lesson section;
          render (optional), how to turn the Markdown into HTML (the "Try it" block passes its
          own, the default is renderMarkdown).
-->
<script lang="ts">
	import { onDestroy } from 'svelte';
	import { goto } from '$app/navigation';
	import { renderMarkdown } from '@gitremastered/course-engine/content/render-markdown';
	import { parseCourseLink } from '@gitremastered/course-engine/content/course-links';
	import { describeCourseLink, type CourseLinkInfo } from '$lib/content/course-link-info';
	import CourseLinkCard from './CourseLinkCard.svelte';
	import { createHoverIntent } from './hover-card-intent';
	import { requestTerminalTyping } from '$lib/stores/terminal-requests';
	import './lesson-terminal.css';

	let {
		markdown,
		render = renderMarkdown
	}: { markdown: string; render?: (markdown: string) => string } = $props();

	const html = $derived(render(markdown));

	/** What the screen-reader status line says after a copy ("Copied git status"), or "". */
	let copyAnnouncement = $state('');

	/** How long a copy button shows that it copied. */
	const copiedFlashInMilliseconds = 1500;

	/** A unique ID for this text's card, so the link can name it as its description. */
	const cardId = `course-link-card-${Math.random().toString(36).slice(2)}`;

	let shownCard: { info: CourseLinkInfo; anchorRect: DOMRect; link: HTMLAnchorElement } | null =
		$state(null);

	/**
	 * Finds the course link an event happened on.
	 * @param event - any event inside the text
	 * @returns the link element, or null when the event was not on a course link
	 */
	function findCourseLinkElement(event: Event): HTMLAnchorElement | null {
		return (event.target as Element | null)?.closest<HTMLAnchorElement>('a.course-link') ?? null;
	}

	/**
	 * Shows the card for a course link (called once the pause is over).
	 * @param linkElement - the hovered or focused link
	 */
	function showCard(linkElement: HTMLAnchorElement): void {
		const link = parseCourseLink(`${linkElement.dataset.linkKind}:${linkElement.dataset.linkId}`);
		if (link === null) {
			return;
		}
		shownCard?.link.removeAttribute('aria-describedby');
		linkElement.setAttribute('aria-describedby', cardId);
		shownCard = {
			info: describeCourseLink(link),
			anchorRect: linkElement.getBoundingClientRect(),
			link: linkElement
		};
	}

	/** Hides the card, if one is shown. */
	function hideCard(): void {
		shownCard?.link.removeAttribute('aria-describedby');
		shownCard = null;
	}

	/** The timing: a card opens after a 400ms pause every time, and closes 100ms after leaving. */
	const hoverIntent = createHoverIntent<HTMLAnchorElement>({
		onOpen: showCard,
		onClose: hideCard
	});

	// A waiting timer must not fire after the text is gone.
	onDestroy(() => hoverIntent.closeNow());

	/**
	 * Asks for the card when the pointer or keyboard focus reaches a course link.
	 * @param event - pointerover or focusin
	 */
	function handleEnter(event: Event): void {
		const linkElement = findCourseLinkElement(event);
		if (linkElement !== null) {
			hoverIntent.requestOpen(linkElement);
		}
	}

	/**
	 * Lets the card go when the pointer or focus leaves the link (not when it moves inside it).
	 * @param event - pointerout or focusout
	 */
	function handleLeave(event: PointerEvent | FocusEvent): void {
		const leftLink = findCourseLinkElement(event);
		const nextTarget = event.relatedTarget as Node | null;
		if (leftLink !== null && !leftLink.contains(nextTarget)) {
			hoverIntent.requestClose();
		}
	}

	/**
	 * Hides the card with Esc (WCAG 1.4.13: extra content can be dismissed). The Esc stops here,
	 * so it does not also leave reading mode.
	 * @param keyEvent - a key press inside the text
	 */
	function handleKey(keyEvent: KeyboardEvent): void {
		if (keyEvent.key === 'Escape' && shownCard !== null) {
			keyEvent.stopPropagation();
			hoverIntent.closeNow();
		}
	}

	/**
	 * Asks the practice terminal to type a strip's command ("Try in terminal"). The lesson
	 * screen leaves Reading mode and unfolds the terminal; the student presses Enter themselves.
	 * @param mouseEvent - the click inside the lesson text
	 * @returns true when the click was on a "Try in terminal" button
	 */
	function tryCommandIfTryButton(mouseEvent: MouseEvent): boolean {
		const tryButton = (mouseEvent.target as Element | null)?.closest<HTMLButtonElement>(
			'[data-try-command]'
		);
		if (tryButton === null || tryButton === undefined) {
			return false;
		}
		requestTerminalTyping(tryButton.dataset.tryCommand ?? '');
		return true;
	}

	/**
	 * Copies the command of a strip's copy button to the clipboard.
	 * @param mouseEvent - a click inside the text
	 * @returns true when the click was on a copy button
	 */
	function copyCommandIfCopyButton(mouseEvent: MouseEvent): boolean {
		const copyButton = (mouseEvent.target as Element | null)?.closest<HTMLButtonElement>(
			'[data-copy-command]'
		);
		if (copyButton === null || copyButton === undefined) {
			return false;
		}
		const command = copyButton.dataset.copyCommand ?? '';
		void navigator.clipboard?.writeText(command).catch(() => {});
		copyButton.dataset.copied = 'true';
		copyAnnouncement = `Copied ${command}`;
		setTimeout(() => {
			delete copyButton.dataset.copied;
			copyAnnouncement = '';
		}, copiedFlashInMilliseconds);
		return true;
	}

	/**
	 * Opens a course link's destination in the app.
	 * @param mouseEvent - a click inside the text
	 */
	function handleClick(mouseEvent: MouseEvent): void {
		if (tryCommandIfTryButton(mouseEvent) || copyCommandIfCopyButton(mouseEvent)) {
			return;
		}
		const linkElement = findCourseLinkElement(mouseEvent);
		const link =
			linkElement === null
				? null
				: parseCourseLink(`${linkElement.dataset.linkKind}:${linkElement.dataset.linkId}`);
		if (link === null) {
			return;
		}
		mouseEvent.preventDefault();
		hoverIntent.closeNow();
		const info = describeCourseLink(link);
		// The address comes from our own content and points inside the app.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		void goto(info.destinationHref);
	}
</script>

<!-- The handlers only watch for course links inside the text; the links themselves are the
     interactive elements, so the wrapper needs no role of its own. -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="lesson-prose"
	onpointerover={handleEnter}
	onpointerout={handleLeave}
	onfocusin={handleEnter}
	onfocusout={handleLeave}
	onkeydown={handleKey}
	onclick={handleClick}
>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- only our own bundled lesson files reach here -->
	{@html html}
</div>

{#if shownCard !== null}
	<CourseLinkCard
		{cardId}
		info={shownCard.info}
		anchorRect={shownCard.anchorRect}
		onpointerenter={hoverIntent.keepOpen}
		onpointerleave={hoverIntent.requestClose}
	/>
{/if}

<!-- Says "Copied git status" to screen readers after a copy button is used. -->
<span class="sr-only" role="status">{copyAnnouncement}</span>
