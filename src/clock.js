// A two-player chess clock: only the player whose turn it is loses time.
// `now` returns the current time in milliseconds; tests pass in a fake one.

import { BLACK, WHITE } from './game.js';

// Nobody gets more than an hour, however the clock is set up, and
// increments add at most a minute per move.
export const MAX_TIME_MS = 60 * 60 * 1000;
export const MAX_INCREMENT_MS = 60 * 1000;

export class ChessClock {
  #remaining;
  #increment;
  #now;
  #active = null; // the player whose time is running, or null
  #since = 0; // when the active player's remaining time was last brought up to date
  #paused = false;

  constructor({ timeMs, incrementMs = 0, now = () => performance.now() }) {
    if (!Number.isFinite(timeMs) || timeMs <= 0 || timeMs > MAX_TIME_MS) {
      throw new RangeError('Time per player must be more than 0 and at most 60 minutes');
    }
    if (!Number.isFinite(incrementMs) || incrementMs < 0 || incrementMs > MAX_INCREMENT_MS) {
      throw new RangeError('The increment must be between 0 and 60 seconds');
    }
    this.#remaining = { [BLACK]: timeMs, [WHITE]: timeMs };
    this.#increment = incrementMs;
    this.#now = now;
  }

  get active() {
    return this.#active;
  }

  get paused() {
    return this.#paused;
  }

  timeLeft(player) {
    const running = player === this.#active && !this.#paused ? this.#now() - this.#since : 0;
    return Math.max(0, this.#remaining[player] - running);
  }

  // Starts (or moves) the running clock to `player`.
  start(player) {
    this.#settle();
    this.#active = player;
  }

  // Called after a move: the mover gets the increment (never going above an
  // hour), their clock stops, and `player`'s starts.
  switchTo(player) {
    this.#settle();
    const mover = this.#active;
    if (mover && this.#remaining[mover] > 0) {
      this.#remaining[mover] = Math.min(MAX_TIME_MS, this.#remaining[mover] + this.#increment);
    }
    this.#active = player;
  }

  stop() {
    this.#settle();
    this.#active = null;
  }

  // While paused no one's time runs.
  pause() {
    this.#settle();
    this.#paused = true;
  }

  resume() {
    this.#paused = false;
    this.#since = this.#now();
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

// In the last ten seconds, the whole seconds left (10 down to 1), for the
// low-time tick; otherwise null.
export function lowTimeSecond(ms) {
  return ms > 0 && ms <= 10_000 ? Math.ceil(ms / 1000) : null;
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
