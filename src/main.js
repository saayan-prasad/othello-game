// Entry point: wires the game rules to the page.

import { createGame, endOnTime, flipsFor, play } from './game.js';
import { ChessClock, lowTimeSecond } from './clock.js';
import { playMove, playTick } from './sound.js';
import { loadSettings, saveSettings } from './settings.js';
import { buildBoard, renderBoard, renderPlayers, renderStatus, renderClocks, renderResult, readTimeControl } from './ui.js';

const newGameDialog = document.getElementById('new-game-dialog');
const newGameForm = document.getElementById('new-game-form');
const resultDialog = document.getElementById('result-dialog');
const settingsDialog = document.getElementById('settings-dialog');
const settingsForm = document.getElementById('settings-form');
const boardEl = document.getElementById('board');
const pauseButton = document.getElementById('pause');
const undoButton = document.getElementById('undo');

let game;
let history; // earlier positions of this game, for undo
let clock; // null in a timeless game
let ticker; // redraws the running clock 50 times a second
let resultTimer; // shows the result dialog shortly after the game ends
let lastTick = null; // the player and second of the last low-time tick, so each second ticks once

// Browsers can refuse access to storage (for example in some private modes).
function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

let settings = loadSettings(browserStorage());

// Wait a moment after the last move, so the players can see the final
// position and the crown, before the result dialog appears.
const RESULT_DELAY_MS = 1000;

function onSquareClick(row, col) {
  // Clicks on squares that are not legal moves are ignored.
  if (game.over || clock?.paused || flipsFor(game, row, col).length === 0) return;
  history.push(game);
  game = play(game, row, col);
  if (settings.moveSound) playMove();
  if (clock) {
    if (game.over) clock.stop();
    else handClockTo(game.turn);
  }
  render();
  if (game.over) showResultSoon();
}

function showResultSoon() {
  clearTimeout(resultTimer);
  resultTimer = setTimeout(() => {
    // Not if the move was undone, or a new game was started, in the meantime.
    if (!game.over || newGameDialog.open) return;
    renderResult(game);
    resultDialog.showModal();
  }, RESULT_DELAY_MS);
}

// Each player's first move is untimed: a clock only runs for a player who has
// already moved. Every position in the history was followed by a move from the
// player whose turn it was, so that tells us who has moved.
function hasMoved(player) {
  return history.some((position) => position.turn === player);
}

function handClockTo(player) {
  if (hasMoved(player)) clock.switchTo(player);
  else clock.stop();
}

function newGame(timeControl) {
  clearInterval(ticker);
  clearTimeout(resultTimer);
  game = createGame();
  history = [];
  clock = timeControl ? new ChessClock(timeControl) : null;
  // Redrawn every 20 ms so the tenths count down smoothly and a flag falls on
  // time. (The clock itself measures to the millisecond.)
  if (clock) ticker = setInterval(tick, 20); // no clock runs until each player has moved
  render();
}

// Redraws the clocks and ends the game if the player to move has run out of time.
function tick() {
  const flagged = clock.flagged();
  if (!flagged) {
    renderClocks(clock);
    tickIfLowOnTime();
    return;
  }
  game = endOnTime(game, flagged);
  clock.stop();
  clearInterval(ticker);
  render();
  showResultSoon();
}

// In the last ten seconds, the running clock ticks once a second (if turned on in Settings).
function tickIfLowOnTime() {
  const second = clock.active && !clock.paused ? lowTimeSecond(clock.timeLeft(clock.active)) : null;
  const key = second && `${clock.active} ${second}`;
  if (key && key !== lastTick && settings.lowTimeSound) playTick();
  lastTick = key;
}

function canUndo() {
  return history.length > 0 && !game.timedOut && !clock?.paused;
}

// Takes back the last move. In timed games the clock passes back to the player
// who is to move again, but time already used is not given back.
function undo() {
  if (!canUndo()) return;
  game = history.pop();
  clearTimeout(resultTimer);
  if (clock) {
    if (hasMoved(game.turn)) clock.start(game.turn);
    else clock.stop();
  }
  render();
}

// The board is hidden while paused, so no one can study it while the clocks are stopped.
function togglePause() {
  if (!clock || game.over) return;
  if (clock.paused) clock.resume();
  else clock.pause();
  render();
}

// The clock is paused while the dialog is open: choosing Cancel leaves the
// game paused rather than charging the player for the time spent in it.
function openNewGameDialog() {
  if (clock && !game.over && !clock.paused) {
    clock.pause();
    render();
  }
  newGameDialog.showModal();
}

function render() {
  renderBoard(game, settings);
  renderPlayers(game);
  renderClocks(clock);
  renderStatus(game, clock);
  boardEl.classList.toggle('paused', Boolean(clock?.paused));
  undoButton.disabled = !canUndo();
  pauseButton.hidden = !clock;
  pauseButton.disabled = game.over;
  pauseButton.textContent = clock?.paused ? 'Resume' : 'Pause';
}

buildBoard(onSquareClick);
undoButton.addEventListener('click', undo);
pauseButton.addEventListener('click', togglePause);
document.getElementById('new-game').addEventListener('click', openNewGameDialog);
newGameForm.addEventListener('submit', (event) => {
  // The dialog closes by itself; only Start begins a new game.
  if (event.submitter?.value === 'start') newGame(readTimeControl(newGameForm));
});

// Settings take effect as soon as a box is ticked or unticked.
document.getElementById('settings').addEventListener('click', () => {
  for (const [key, value] of Object.entries(settings)) settingsForm.elements[key].checked = value;
  settingsDialog.showModal();
});
settingsForm.addEventListener('change', () => {
  for (const key of Object.keys(settings)) settings[key] = settingsForm.elements[key].checked;
  saveSettings(settings, browserStorage());
  render();
});

resultDialog.addEventListener('close', () => {
  if (resultDialog.returnValue === 'new') openNewGameDialog();
});

// Typing a custom time selects the Custom option.
newGameForm.elements['custom-minutes'].addEventListener('focus', () => {
  newGameForm.querySelector('input[name="time"][value="custom"]').checked = true;
});

newGame(null);
newGameDialog.showModal();
