// Entry point: wires the game rules to the page.

import { createGame } from './game.js';
import { buildBoard, renderBoard } from './ui.js';

const game = createGame();

buildBoard();
renderBoard(game);
