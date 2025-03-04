import test from 'node:test';
import assert from 'node:assert/strict';
import { BLACK, WHITE, createGame } from '../src/game.js';

test('a new game has four discs in the middle and black to move', () => {
  const game = createGame();
  assert.equal(game.board[3][3], WHITE);
  assert.equal(game.board[3][4], BLACK);
  assert.equal(game.board[4][3], BLACK);
  assert.equal(game.board[4][4], WHITE);
  assert.equal(game.board.flat().filter((square) => square !== null).length, 4);
  assert.equal(game.turn, BLACK);
});
