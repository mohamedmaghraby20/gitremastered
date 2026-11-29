/**
 * terminal-requests.ts
 * Lets the lesson text ask the practice terminal to type a command for the student ("Try in
 * terminal" on a command strip). The terminal pastes it at the prompt without pressing Enter,
 * so the student still runs it; the lesson screen shows and unfolds the terminal first.
 */

import { writable, type Readable } from 'svelte/store';

/** One request: the command to type, and a number that makes repeated requests distinct. */
export type TerminalTypingRequest = { command: string; requestNumber: number };

const requestStore = writable<TerminalTypingRequest | null>(null);
let lastRequestNumber = 0;

/** The latest request, or null before the first one. */
export const terminalTypingRequest: Readable<TerminalTypingRequest | null> = requestStore;

/**
 * Asks the practice terminal to type a command at its prompt (without pressing Enter).
 * @param command - the command line to type
 */
export function requestTerminalTyping(command: string): void {
	lastRequestNumber += 1;
	requestStore.set({ command, requestNumber: lastRequestNumber });
}
