// Entry point: wires the game rules to the page.

import { createGame, endOnTime, flipsFor, play } from './game.js';
import { ChessClock } from './clock.js';
import { buildBoard, renderBoard, renderPlayers, renderStatus, renderClocks, readTimeControl } from './ui.js';

const newGameDialog = document.getElementById('new-game-dialog');
const newGameForm = document.getElementById('new-game-form');
const boardEl = document.getElementById('board');
const pauseButton = document.getElementById('pause');

let game;
let clock; // null in a timeless game
let ticker; // redraws the running clock several times a second

function onSquareClick(row, col) {
  // Clicks on squares that are not legal moves are ignored.
  if (game.over || clock?.paused || flipsFor(game, row, col).length === 0) return;
  game = play(game, row, col);
  if (clock) {
    if (game.over) clock.stop();
    else clock.switchTo(game.turn);
  }
  render();
}

function newGame(timeControl) {
  clearInterval(ticker);
  game = createGame();
  clock = timeControl ? new ChessClock(timeControl) : null;
  if (clock) {
    clock.start(game.turn);
    ticker = setInterval(tick, 100);
  }
  render();
}

// Redraws the clocks and ends the game if the player to move has run out of time.
function tick() {
  const flagged = clock.flagged();
  if (!flagged) {
    renderClocks(clock);
    return;
  }
  game = endOnTime(game, flagged);
  clock.stop();
  clearInterval(ticker);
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
  renderBoard(game);
  renderPlayers(game);
  renderClocks(clock);
  renderStatus(game, clock);
  boardEl.classList.toggle('paused', Boolean(clock?.paused));
  pauseButton.hidden = !clock;
  pauseButton.disabled = game.over;
  pauseButton.textContent = clock?.paused ? 'Resume' : 'Pause';
}

buildBoard(onSquareClick);
pauseButton.addEventListener('click', togglePause);
document.getElementById('new-game').addEventListener('click', openNewGameDialog);
newGameForm.addEventListener('submit', (event) => {
  // The dialog closes by itself; only Start begins a new game.
  if (event.submitter?.value === 'start') newGame(readTimeControl(newGameForm));
});

// Typing a custom time selects the Custom option.
newGameForm.elements['custom-minutes'].addEventListener('focus', () => {
  newGameForm.querySelector('input[name="time"][value="custom"]').checked = true;
});

newGame(null);
newGameDialog.showModal();
