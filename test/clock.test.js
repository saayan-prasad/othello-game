import test from 'node:test';
import assert from 'node:assert/strict';
import { BLACK, WHITE } from '../src/game.js';
import { ChessClock, MAX_TIME_MS, MAX_INCREMENT_MS, formatTime, lowTimeSecond } from '../src/clock.js';

// A clock driven by a fake time source that tests move forward by hand.
function fakeClock(options) {
  let time = 0;
  const clock = new ChessClock({ ...options, now: () => time });
  return { clock, advance: (ms) => { time += ms; } };
}

const MINUTE = 60_000;

test('only the player to move loses time', () => {
  const { clock, advance } = fakeClock({ timeMs: MINUTE });
  clock.start(BLACK);
  advance(1500);
  assert.equal(clock.timeLeft(BLACK), MINUTE - 1500);
  assert.equal(clock.timeLeft(WHITE), MINUTE);
});

test('switching hands the running clock to the other player', () => {
  const { clock, advance } = fakeClock({ timeMs: MINUTE });
  clock.start(BLACK);
  advance(1000);
  clock.switchTo(WHITE);
  advance(4000);
  assert.equal(clock.active, WHITE);
  assert.equal(clock.timeLeft(BLACK), MINUTE - 1000);
  assert.equal(clock.timeLeft(WHITE), MINUTE - 4000);
});

test('a player whose time runs out is flagged and their time stays at zero', () => {
  const { clock, advance } = fakeClock({ timeMs: MINUTE });
  clock.start(BLACK);
  advance(MINUTE - 1);
  assert.equal(clock.flagged(), null);
  advance(5000);
  assert.equal(clock.timeLeft(BLACK), 0);
  assert.equal(clock.flagged(), BLACK);
});

test('a stopped clock does not run', () => {
  const { clock, advance } = fakeClock({ timeMs: MINUTE });
  clock.start(BLACK);
  advance(1000);
  clock.stop();
  advance(MINUTE * 5);
  assert.equal(clock.timeLeft(BLACK), MINUTE - 1000);
  assert.equal(clock.flagged(), null);
});

test('times are shown as minutes and seconds, with tenths under ten seconds', () => {
  assert.equal(formatTime(5 * MINUTE), '5:00');
  assert.equal(formatTime(3 * MINUTE + 4100), '3:05');
  assert.equal(formatTime(60 * MINUTE), '60:00');
  assert.equal(formatTime(10_000), '0:10');
  assert.equal(formatTime(9_999), '0:09.9');
  assert.equal(formatTime(430), '0:00.4');
  assert.equal(formatTime(0), '0:00.0');
});

test('a clock allows up to an hour per player and no more', () => {
  assert.equal(new ChessClock({ timeMs: MAX_TIME_MS }).timeLeft(BLACK), 60 * MINUTE);
  assert.throws(() => new ChessClock({ timeMs: MAX_TIME_MS + 1 }), RangeError);
  assert.throws(() => new ChessClock({ timeMs: 0 }), RangeError);
  assert.throws(() => new ChessClock({ timeMs: -MINUTE }), RangeError);
  assert.throws(() => new ChessClock({ timeMs: NaN }), RangeError);
  assert.throws(() => new ChessClock({ timeMs: Infinity }), RangeError);
});

test('the increment is added after each move', () => {
  const { clock, advance } = fakeClock({ timeMs: MINUTE, incrementMs: 2000 });
  clock.start(BLACK);
  advance(5000);
  clock.switchTo(WHITE);
  assert.equal(clock.timeLeft(BLACK), MINUTE - 5000 + 2000);
  clock.switchTo(BLACK);
  assert.equal(clock.timeLeft(WHITE), MINUTE + 2000);
});

test('the increment is also added when the opponent passes', () => {
  const { clock, advance } = fakeClock({ timeMs: MINUTE, incrementMs: 2000 });
  clock.start(BLACK);
  advance(1000);
  clock.switchTo(BLACK);
  assert.equal(clock.timeLeft(BLACK), MINUTE + 1000);
});

test('starting a clock does not add the increment', () => {
  const { clock } = fakeClock({ timeMs: MINUTE, incrementMs: 2000 });
  clock.start(BLACK);
  clock.start(WHITE);
  assert.equal(clock.timeLeft(BLACK), MINUTE);
});

test('increments never take a player above an hour', () => {
  const { clock } = fakeClock({ timeMs: MAX_TIME_MS, incrementMs: MAX_INCREMENT_MS });
  clock.start(BLACK);
  clock.switchTo(WHITE);
  assert.equal(clock.timeLeft(BLACK), MAX_TIME_MS);
});

test('a player who has run out of time gets no increment', () => {
  const { clock, advance } = fakeClock({ timeMs: MINUTE, incrementMs: 5000 });
  clock.start(BLACK);
  advance(2 * MINUTE);
  clock.switchTo(WHITE);
  assert.equal(clock.timeLeft(BLACK), 0);
});

test('the increment must be between 0 and 60 seconds', () => {
  assert.throws(() => new ChessClock({ timeMs: MINUTE, incrementMs: MAX_INCREMENT_MS + 1 }), RangeError);
  assert.throws(() => new ChessClock({ timeMs: MINUTE, incrementMs: -1 }), RangeError);
  assert.throws(() => new ChessClock({ timeMs: MINUTE, incrementMs: NaN }), RangeError);
});

test('a paused clock does not run until it is resumed', () => {
  const { clock, advance } = fakeClock({ timeMs: MINUTE });
  clock.start(BLACK);
  advance(1000);
  clock.pause();
  advance(10 * MINUTE);
  assert.equal(clock.paused, true);
  assert.equal(clock.timeLeft(BLACK), MINUTE - 1000);
  assert.equal(clock.flagged(), null);
  clock.resume();
  advance(2000);
  assert.equal(clock.paused, false);
  assert.equal(clock.timeLeft(BLACK), MINUTE - 3000);
});

test('the low-time tick counts the last ten seconds down', () => {
  assert.equal(lowTimeSecond(10_001), null);
  assert.equal(lowTimeSecond(10_000), 10);
  assert.equal(lowTimeSecond(9_001), 10);
  assert.equal(lowTimeSecond(9_000), 9);
  assert.equal(lowTimeSecond(1), 1);
  assert.equal(lowTimeSecond(0), null);
});
