// Entry point: wires the game rules to the page.

import { createGame, flipsFor, play } from './game.js';
import { buildBoard, renderBoard } from './ui.js';

let game = createGame();

function onSquareClick(row, col) {
  // Clicks on squares that are not legal moves are ignored.
  if (game.over || flipsFor(game, row, col).length === 0) return;
  game = play(game, row, col);
  renderBoard(game);
}

buildBoard(onSquareClick);
renderBoard(game);
