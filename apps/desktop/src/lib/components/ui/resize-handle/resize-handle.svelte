<!--
  resize-handle.svelte
  A drag handle between two panels, like the lesson and practice columns. It sits on the line
  between them and takes no space; its grab area is a few pixels wide on each side.
  - Mouse: drag it. Double-click: back to the design's default split.
  - Keyboard: Tab to it (a focus ring shows), arrows move it 2%, Home and End jump to the limits.
  - Screen readers hear a separator with its label and the first panel's share in percent.
  The handle measures the panels right before and after it, so the two panels' sizes always
  add up to 100%, whatever padding or gaps surround them.

  Inputs:  direction ("columns": panels side by side, "rows": panels on top of each other),
           label (e.g. "Resize the lesson and practice columns"),
           limits (the first panel's smallest and largest share),
           onresize (called with the first panel's new share while dragging and after a key),
           onreset (called on double-click), onresizeend (called once a drag ends, to save),
           onpushpastlimit (optional: called while the student keeps pushing past a limit, by
           dragging beyond it or pressing toward it at the limit; gets "smallest" or "largest";
           returns true when that folded or opened a panel, so the drag waits for the panels),
           isFixed (optional, false by default: true when the panels cannot change size, for
           example when the first one is folded; the handle then resizes nothing and only
           reports pushes, so dragging it can still make room; double-click does nothing),
           hint (optional tooltip; by default "Drag to resize. Double-click to reset."),
           class (optional extra classes, e.g. to hide the handle in a small window).
-->
<script lang="ts">
	import {
		clampShare,
		shareFromDrag,
		shareFromKey,
		type ShareLimits
	} from '$lib/layout/panel-sizes';

	let {
		direction,
		label,
		limits,
		onresize,
		onresizeend,
		onreset,
		onpushpastlimit,
		isFixed = false,
		hint = 'Drag to resize. Double-click to reset.',
		class: extraClasses = ''
	}: {
		direction: 'columns' | 'rows';
		label: string;
		limits: ShareLimits;
		onresize: (firstShare: number) => void;
		onresizeend: (firstShare: number) => void;
		onreset: () => void;
		onpushpastlimit?: (edge: 'smallest' | 'largest') => boolean | void;
		isFixed?: boolean;
		hint?: string;
		class?: string;
	} = $props();

	let handleElement: HTMLDivElement | undefined = $state();
	let firstShare = $state(50);
	let isDragging = $state(false);
	/** Where the pointer was when the drag (re)started, in pixels along the direction. */
	let dragStartPosition = 0;
	/** The first panel's size (px) when the drag (re)started: the drag adds the pointer's move to it. */
	let dragStartSize = 0;
	/** After a push folded or opened a panel: ignore the pointer until then, while the panels move. */
	let settledAt = 0;

	/**
	 * A push counts only after the pointer moved this many pixels since the drag (re)started, so a
	 * shaky click does nothing and one fold never runs straight into the next.
	 */
	const pushThreshold = 8;

	/** The limits in use: a fixed handle stays where it is, so any push goes past a limit. */
	const activeLimits: ShareLimits = $derived(
		isFixed ? { smallest: firstShare, largest: firstShare } : limits
	);

	/**
	 * Measures the two panels around the handle.
	 * @returns their size together, in pixels along the direction (0 when one is missing)
	 */
	function measureSpaceSize(): number {
		const firstPanel = handleElement?.previousElementSibling?.getBoundingClientRect();
		const secondPanel = handleElement?.nextElementSibling?.getBoundingClientRect();
		if (firstPanel === undefined || secondPanel === undefined) {
			return 0;
		}
		if (direction === 'columns') {
			return firstPanel.width + secondPanel.width;
		}
		return firstPanel.height + secondPanel.height;
	}

	/** Reads the first panel's size along the direction, in pixels (0 when it is missing). */
	function readFirstSize(): number {
		const firstPanel = handleElement?.previousElementSibling?.getBoundingClientRect();
		if (firstPanel === undefined) {
			return 0;
		}
		return direction === 'columns' ? firstPanel.width : firstPanel.height;
	}

	/** Reads the first panel's share as it is on screen now (also when no size was saved). */
	function readShareOnScreen(): number {
		return shareFromDrag(readFirstSize(), 0, measureSpaceSize());
	}

	/**
	 * Starts (or restarts) the drag from where the pointer and the panels are now.
	 * @param pointerPosition - the pointer's position along the direction, in pixels
	 */
	function restartDragFrom(pointerPosition: number): void {
		firstShare = readShareOnScreen();
		dragStartPosition = pointerPosition;
		dragStartSize = readFirstSize();
	}

	/** Reads the design's base duration (0 when reduce motion is on), in milliseconds. */
	function readMotionDuration(): number {
		if (handleElement === undefined) {
			return 0;
		}
		return parseFloat(getComputedStyle(handleElement).getPropertyValue('--duration-base')) || 0;
	}

	/** Reads the share again, for screen readers: after drawing, on focus, hover and window resize. */
	function refreshShare(): void {
		if (handleElement !== undefined && !isDragging) {
			firstShare = readShareOnScreen();
		}
	}

	/*
	 * Reads the share on first draw, and again when the handle turns fixed or its limits move
	 * (a panel folds or unfolds), after the browser has redrawn, so the value never stays
	 * from the old layout.
	 */
	$effect(() => {
		void isFixed;
		void limits;
		const frame = requestAnimationFrame(refreshShare);
		return () => cancelAnimationFrame(frame);
	});

	/**
	 * Starts a drag: the handle keeps the pointer even when it leaves the thin grab area.
	 * @param pointerEvent - the press on the handle
	 */
	function startDrag(pointerEvent: PointerEvent): void {
		pointerEvent.preventDefault();
		handleElement?.setPointerCapture(pointerEvent.pointerId);
		// Start from the screen, so a fixed handle's limits sit exactly where it is now.
		restartDragFrom(readPointerPosition(pointerEvent));
		settledAt = 0;
		isDragging = true;
	}

	/**
	 * Reads the pointer's position along the handle's direction.
	 * @param pointerEvent - a pointer event
	 * @returns x for side-by-side panels, y for stacked panels, in pixels
	 */
	function readPointerPosition(pointerEvent: PointerEvent): number {
		return direction === 'columns' ? pointerEvent.clientX : pointerEvent.clientY;
	}

	/**
	 * Follows the pointer while dragging. The first panel grows by exactly as much as the pointer
	 * moved, so when a push folds or opens a panel and everything shifts, nothing jumps.
	 * @param pointerEvent - the pointer's move
	 */
	function followPointer(pointerEvent: PointerEvent): void {
		if (!isDragging) {
			return;
		}
		const pointerPosition = readPointerPosition(pointerEvent);
		if (settledAt !== 0) {
			// A panel just folded or opened: wait for it to finish moving, then go on from there.
			if (performance.now() < settledAt) {
				return;
			}
			settledAt = 0;
			restartDragFrom(pointerPosition);
		}
		const moved = pointerPosition - dragStartPosition;
		if (isFixed && Math.abs(moved) < pushThreshold) {
			return;
		}
		const wantedShare = shareFromDrag(dragStartSize, moved, measureSpaceSize());
		firstShare = clampShare(wantedShare, activeLimits);
		if (!isFixed) {
			onresize(firstShare);
		}
		if (Math.abs(moved) >= pushThreshold) {
			reportPushPastLimit(wantedShare);
		}
	}

	/**
	 * Tells the parent when the student pushes beyond a limit, so it can make room. When that
	 * folds or opens a panel, the drag pauses while the panels move, then restarts from there.
	 * @param wantedShare - the share the student is asking for, before the limits apply
	 */
	function reportPushPastLimit(wantedShare: number): void {
		let edge: 'smallest' | 'largest' | null = null;
		if (wantedShare < activeLimits.smallest) {
			edge = 'smallest';
		} else if (wantedShare > activeLimits.largest) {
			edge = 'largest';
		}
		if (edge === null) {
			return;
		}
		const didLayoutChange = onpushpastlimit?.(edge) === true;
		if (didLayoutChange) {
			// One extra frame, so the drag restarts from the finished layout.
			settledAt = performance.now() + readMotionDuration() + 20;
		}
	}

	/**
	 * Ends a drag and reports the final share, so it can be saved.
	 * @param pointerEvent - the release
	 */
	function endDrag(pointerEvent: PointerEvent): void {
		if (!isDragging) {
			return;
		}
		isDragging = false;
		handleElement?.releasePointerCapture(pointerEvent.pointerId);
		if (settledAt === 0) {
			if (!isFixed) {
				onresizeend(firstShare);
			}
			return;
		}
		// Released right after a push: the share is from the old layout, so save the new one once it settled.
		const waitTime = Math.max(0, settledAt - performance.now());
		settledAt = 0;
		setTimeout(() => {
			if (!isFixed) {
				onresizeend(readShareOnScreen());
			}
		}, waitTime);
	}

	/**
	 * Moves the handle with the arrow keys, Home and End.
	 * @param keyEvent - the key press while the handle has focus
	 */
	function handleKey(keyEvent: KeyboardEvent): void {
		// Start from the last value, not the screen: quick presses can come before a redraw.
		const newShare = shareFromKey(firstShare, keyEvent.key, activeLimits);
		if (newShare === null) {
			return;
		}
		const isTowardSmallest = ['ArrowLeft', 'ArrowUp', 'Home'].includes(keyEvent.key);
		if (firstShare <= activeLimits.smallest && isTowardSmallest) {
			onpushpastlimit?.('smallest');
		} else if (firstShare >= activeLimits.largest && !isTowardSmallest) {
			onpushpastlimit?.('largest');
		}
		keyEvent.preventDefault();
		if (isFixed) {
			return;
		}
		firstShare = newShare;
		onresize(newShare);
		onresizeend(newShare);
	}

	/** Goes back to the design's default split, then reads the share again (not when fixed). */
	function resetSplit(): void {
		if (isFixed) {
			return;
		}
		onreset();
		requestAnimationFrame(() => (firstShare = readShareOnScreen()));
	}
</script>

<svelte:window onresize={refreshShare} />

<!-- A focusable separator with a value is the WAI-ARIA "window splitter" widget, which is
     interactive by design; Svelte's checker counts every separator as static. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
	bind:this={handleElement}
	role="separator"
	tabindex="0"
	aria-label={label}
	aria-orientation={direction === 'columns' ? 'vertical' : 'horizontal'}
	aria-valuemin={activeLimits.smallest}
	aria-valuemax={activeLimits.largest}
	aria-valuenow={firstShare}
	aria-valuetext={`${firstShare}%`}
	title={hint}
	onpointerdown={startDrag}
	onpointermove={followPointer}
	onpointerup={endDrag}
	onpointercancel={endDrag}
	ondblclick={resetSplit}
	onfocus={refreshShare}
	onpointerenter={refreshShare}
	onkeydown={handleKey}
	class={[
		'group relative z-10 shrink-0 touch-none outline-none select-none',
		direction === 'columns' ? 'w-0 cursor-col-resize' : 'h-0 cursor-row-resize',
		extraClasses
	]}
>
	<!-- The grab area: a few pixels on each side of the line, highlighted on hover, drag and focus. -->
	<span
		class={[
			'absolute flex items-center justify-center rounded-small transition-colors duration-(--duration-fast)',
			'group-hover:bg-border group-focus-visible:outline-2 group-focus-visible:outline-primary',
			isDragging && 'bg-border',
			direction === 'columns' ? 'inset-y-0 -left-1 w-2' : 'inset-x-0 -top-1 h-2'
		]}
	>
		<span
			aria-hidden="true"
			class="type-label-mono text-ink-faint opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
		>
			{direction === 'columns' ? '⋮' : '⋯'}
		</span>
	</span>
</div>
