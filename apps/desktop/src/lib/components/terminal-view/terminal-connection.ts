/**
 * terminal-connection.ts
 * Connects one terminal screen to one shell session in the Rust core: starts the session,
 * passes output to the screen in order, sends typed keys and size changes, and closes it.
 *
 * Two subtle points, both about the moment before startSession() has returned the session ID:
 * - the shell can already print its prompt; that output is kept and shown once the ID is known.
 * - the screen can already change size (the panel settles into its real width and height);
 *   the newest size is kept and sent once the ID is known. Sending the size from opening time
 *   instead left the shell thinking the screen was narrow, so lines wrapped in the wrong place.
 */

import type { UnlistenFn } from '@tauri-apps/api/event';
import type { TerminalOutput } from '$lib/tauri/events';
import type { TerminalBridge } from './terminal-bridge';

/** The line shown when the shell ends by itself (for example after typing "exit"). */
export const shellEndedMessage =
	'\r\n[The shell ended. Use "Reset practice" to start a new one.]\r\n';

/** One terminal screen's link to its shell session. */
export class TerminalConnection {
	private readonly bridge: TerminalBridge;
	private readonly writeToScreen: (text: string) => void;
	private sessionId: string | null = null;
	private outputBeforeStart: TerminalOutput[] = [];
	private screenSize = { columns: 80, rows: 24 };
	private stopListeners: UnlistenFn[] = [];
	private isClosed = false;

	/**
	 * @param bridge - the Rust core's terminal actions and events
	 * @param writeToScreen - shows text on the terminal screen
	 */
	constructor(bridge: TerminalBridge, writeToScreen: (text: string) => void) {
		this.bridge = bridge;
		this.writeToScreen = writeToScreen;
	}

	/**
	 * Starts listening, starts the shell in a practice folder, and sends the screen's size.
	 * @param practiceFolderPath - where the shell starts
	 * @param columns - characters per line on screen when opening
	 * @param rows - lines on screen when opening
	 */
	async open(practiceFolderPath: string, columns: number, rows: number): Promise<void> {
		this.screenSize = { columns, rows };
		this.stopListeners.push(
			await this.bridge.listenForOutput((output) => this.receiveOutput(output)),
			await this.bridge.listenForExit((exited) => {
				if (exited.sessionId === this.sessionId) {
					this.writeToScreen(shellEndedMessage);
				}
			})
		);
		const sessionId = await this.bridge.startSession(practiceFolderPath);
		if (this.isClosed) {
			await this.bridge.closeSession(sessionId);
			return;
		}
		this.sessionId = sessionId;
		this.showOutputFromBeforeStart(sessionId);
		// The newest size: the screen may have changed size while the shell was starting.
		await this.bridge.resize(sessionId, this.screenSize.columns, this.screenSize.rows);
	}

	/**
	 * Sends typed keys or pasted text to the shell.
	 * @param text - the characters
	 */
	sendInput(text: string): void {
		if (this.sessionId !== null) {
			void this.bridge.sendInput(this.sessionId, text);
		}
	}

	/**
	 * Tells the shell the screen's new size, or keeps it to send once the shell has started.
	 * @param columns - characters per line
	 * @param rows - lines
	 */
	resize(columns: number, rows: number): void {
		this.screenSize = { columns, rows };
		if (this.sessionId !== null) {
			void this.bridge.resize(this.sessionId, columns, rows);
		}
	}

	/** Stops listening and stops the shell. Safe to call more than once. */
	async close(): Promise<void> {
		this.isClosed = true;
		for (const stopListening of this.stopListeners) {
			stopListening();
		}
		this.stopListeners = [];
		if (this.sessionId !== null) {
			const sessionId = this.sessionId;
			this.sessionId = null;
			await this.bridge.closeSession(sessionId);
		}
	}

	/**
	 * Shows output that belongs to this session; keeps it for later if the ID is not known yet.
	 * @param output - one output event (from any session)
	 */
	private receiveOutput(output: TerminalOutput): void {
		if (this.sessionId === null) {
			this.outputBeforeStart.push(output);
			return;
		}
		if (output.sessionId === this.sessionId) {
			this.writeToScreen(output.text);
		}
	}

	/**
	 * Shows the kept output of this session, in order, and forgets the rest.
	 * @param sessionId - this connection's session
	 */
	private showOutputFromBeforeStart(sessionId: string): void {
		for (const output of this.outputBeforeStart) {
			if (output.sessionId === sessionId) {
				this.writeToScreen(output.text);
			}
		}
		this.outputBeforeStart = [];
	}
}
