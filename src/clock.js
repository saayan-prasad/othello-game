// A two-player chess clock: only the player whose turn it is loses time.
// `now` returns the current time in milliseconds; tests pass in a fake one.

import { BLACK, WHITE } from './game.js';

export class ChessClock {
  #remaining;
  #now;
  #active = null; // the player whose time is running, or null
  #since = 0; // when the active player's remaining time was last brought up to date

  constructor({ timeMs, now = () => performance.now() }) {
    this.#remaining = { [BLACK]: timeMs, [WHITE]: timeMs };
    this.#now = now;
  }

  get active() {
    return this.#active;
  }

  timeLeft(player) {
    const running = player === this.#active ? this.#now() - this.#since : 0;
    return Math.max(0, this.#remaining[player] - running);
  }

  // Starts (or moves) the running clock to `player`.
  start(player) {
    this.#settle();
    this.#active = player;
  }

  // Called after a move: the mover's clock stops and `player`'s starts.
  switchTo(player) {
    this.start(player);
  }

  stop() {
    this.#settle();
    this.#active = null;
  }

  // The player who has run out of time, if any.
  flagged() {
    return this.#active && this.timeLeft(this.#active) === 0 ? this.#active : null;
  }

  // Saves the running player's time so far, so the clock can change hands.
  #settle() {
    if (this.#active) this.#remaining[this.#active] = this.timeLeft(this.#active);
    this.#since = this.#now();
  }
}

// 3:05 for longer times; 0:09.4 with tenths for the last ten seconds.
export function formatTime(ms) {
  if (ms >= 10_000) {
    const seconds = Math.ceil(ms / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }
  const tenths = Math.floor(ms / 100);
  return `0:${String(Math.floor(tenths / 10)).padStart(2, '0')}.${tenths % 10}`;
}
