import test from 'node:test';
import assert from 'node:assert/strict';
import { BLACK, WHITE, createGame, endOnTime, flipsFor, legalMoves, play, score, winner } from '../src/game.js';

// Builds a game from 8 strings, one per row: B = black, W = white, . = empty.
function gameFrom(rows, turn = BLACK) {
  const board = rows.map((row) => [...row].map((ch) => (ch === 'B' ? BLACK : ch === 'W' ? WHITE : null)));
  return { ...createGame(), board, turn };
}

test('a new game has four discs in the middle and black to move', () => {
  const game = createGame();
  assert.equal(game.board[3][3], WHITE);
  assert.equal(game.board[3][4], BLACK);
  assert.equal(game.board[4][3], BLACK);
  assert.equal(game.board[4][4], WHITE);
  assert.equal(game.board.flat().filter((square) => square !== null).length, 4);
  assert.equal(game.turn, BLACK);
});

test('an opening move flips the disc it surrounds', () => {
  assert.deepEqual(flipsFor(createGame(), 2, 3), [[3, 3]]);
});

test('occupied squares and squares that flip nothing are not legal', () => {
  const game = createGame();
  assert.deepEqual(flipsFor(game, 3, 3), []);
  assert.deepEqual(flipsFor(game, 0, 0), []);
});

test('a move flips in all eight directions at once', () => {
  const game = gameFrom([
    'B..B..B.',
    '.W.W.W..',
    '..WWW...',
    'BWW.WWB.',
    '..WWW...',
    '.W.W.W..',
    'B..B..B.',
    '........',
  ]);
  assert.equal(flipsFor(game, 3, 3).length, 16);
});

test('a run of opponent discs that is not closed off does not flip', () => {
  const game = gameFrom([
    '.WW.....',
    '.WWWWWWW',
    '........',
    '........',
    '........',
    '........',
    '........',
    '........',
  ]);
  assert.deepEqual(flipsFor(game, 0, 0), []);
  assert.deepEqual(flipsFor(game, 1, 0), []);
});

test('white flips black discs on white\'s turn', () => {
  const game = { ...createGame(), turn: WHITE };
  assert.deepEqual(flipsFor(game, 2, 4), [[3, 4]]);
});

test('playing a move places a disc, flips, and passes the turn', () => {
  const game = play(createGame(), 2, 3);
  assert.equal(game.board[2][3], BLACK);
  assert.equal(game.board[3][3], BLACK);
  assert.equal(game.turn, WHITE);
});

test('playing a move leaves the original game unchanged', () => {
  const before = createGame();
  play(before, 2, 3);
  assert.equal(before.board[2][3], null);
  assert.equal(before.board[3][3], WHITE);
  assert.equal(before.turn, BLACK);
});

test('an illegal move is rejected', () => {
  assert.throws(() => play(createGame(), 0, 0), /Illegal move at a1/);
});

test('black has four legal opening moves', () => {
  assert.deepEqual(legalMoves(createGame()), [[2, 3], [3, 2], [4, 5], [5, 4]]);
});

// Black plays d1 (row 0, col 3) and captures white's top-row discs. White's only
// remaining disc is stuck in the corner, so white must pass, while black can still
// play f8 (row 7, col 5).
const WHITE_MUST_PASS = gameFrom([
  'BWW.....',
  '........',
  '........',
  '........',
  '........',
  '........',
  '........',
  '......WB',
]);

test('a player with no legal move passes and the other player goes again', () => {
  const game = play(WHITE_MUST_PASS, 0, 3);
  assert.equal(game.turn, BLACK);
  assert.equal(game.passed, WHITE);
});

test('a normal move is not a pass', () => {
  assert.equal(play(createGame(), 2, 3).passed, null);
});

test('the game ends when neither player can move', () => {
  const game = play(play(WHITE_MUST_PASS, 0, 3), 7, 5);
  assert.equal(game.over, true);
  assert.deepEqual(score(game), { black: 7, white: 0 });
  assert.equal(winner(game), BLACK);
});

test('no moves can be played once the game is over', () => {
  const game = play(play(WHITE_MUST_PASS, 0, 3), 7, 5);
  assert.throws(() => play(game, 1, 0), /over/);
});

test('a new game scores two each', () => {
  assert.deepEqual(score(createGame()), { black: 2, white: 2 });
});

test('equal disc counts are a draw', () => {
  const game = gameFrom(['BBW.....', 'W.......', '........', '........', '........', '........', '........', '........']);
  assert.equal(winner(game), null);
});

test('the player with more discs wins', () => {
  const game = gameFrom(['BWW.....', 'W.......', '........', '........', '........', '........', '........', '........']);
  assert.equal(winner(game), WHITE);
});

test('the last move is remembered', () => {
  assert.equal(createGame().lastMove, null);
  assert.deepEqual(play(createGame(), 2, 3).lastMove, [2, 3]);
});

test('running out of time loses, even with more discs', () => {
  const game = endOnTime(play(createGame(), 2, 3), BLACK);
  assert.equal(game.over, true);
  assert.equal(game.timedOut, BLACK);
  assert.equal(winner(game), WHITE);
});
