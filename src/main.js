// Entry point: wires the game rules to the page.

import { createGame, flipsFor, play } from './game.js';
import { buildBoard, renderBoard, renderPlayers, renderStatus } from './ui.js';

let game;

function onSquareClick(row, col) {
  // Clicks on squares that are not legal moves are ignored.
  if (game.over || flipsFor(game, row, col).length === 0) return;
  game = play(game, row, col);
  render();
}

function newGame() {
  game = createGame();
  render();
}

function render() {
  renderBoard(game);
  renderPlayers(game);
  renderStatus(game);
}

buildBoard(onSquareClick);
document.getElementById('new-game').addEventListener('click', newGame);
newGame();
