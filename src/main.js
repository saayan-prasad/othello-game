// Entry point: wires the game rules to the page.

import { createGame, endOnTime, flipsFor, play } from './game.js';
import { ChessClock } from './clock.js';
import { buildBoard, renderBoard, renderPlayers, renderStatus, renderClocks, readTimeControl } from './ui.js';

const newGameDialog = document.getElementById('new-game-dialog');
const newGameForm = document.getElementById('new-game-form');

let game;
let clock; // null in a timeless game
let ticker; // redraws the running clock several times a second

function onSquareClick(row, col) {
  // Clicks on squares that are not legal moves are ignored.
  if (game.over || flipsFor(game, row, col).length === 0) return;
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

function render() {
  renderBoard(game);
  renderPlayers(game);
  renderClocks(clock);
  renderStatus(game);
}

buildBoard(onSquareClick);
document.getElementById('new-game').addEventListener('click', () => newGameDialog.showModal());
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
