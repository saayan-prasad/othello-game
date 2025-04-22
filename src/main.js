// Entry point: wires the game rules to the page.

import { createGame, flipsFor, play } from './game.js';
import { ChessClock } from './clock.js';
import { buildBoard, renderBoard, renderPlayers, renderStatus, renderClocks, readTimeControl } from './ui.js';

const newGameDialog = document.getElementById('new-game-dialog');
const newGameForm = document.getElementById('new-game-form');

let game;
let clock; // null in a timeless game

function onSquareClick(row, col) {
  // Clicks on squares that are not legal moves are ignored.
  if (game.over || flipsFor(game, row, col).length === 0) return;
  game = play(game, row, col);
  render();
}

function newGame(timeControl) {
  game = createGame();
  clock = timeControl ? new ChessClock(timeControl) : null;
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

newGame(null);
newGameDialog.showModal();
