// Othello rules. Nothing here touches the page, so it can be tested with `node --test`.

export const SIZE = 8;
export const BLACK = 'black';
export const WHITE = 'white';

const DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

export function opponent(player) {
  return player === BLACK ? WHITE : BLACK;
}

// A game is a plain object. Moves return a new one and never change the old one.
//   board:    8 rows of 8 squares, each BLACK, WHITE or null (empty)
//   turn:     the player to move
//   lastMove: [row, col] of the move just played, or null
//   passed:   the player who just had to pass, or null
//   over:     true once neither player can move, or a player runs out of time
//   timedOut: the player who ran out of time, or null
export function createGame() {
  const board = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  board[3][3] = WHITE;
  board[3][4] = BLACK;
  board[4][3] = BLACK;
  board[4][4] = WHITE;
  return { board, turn: BLACK, lastMove: null, passed: null, over: false, timedOut: null };
}

function onBoard(row, col) {
  return row >= 0 && row < SIZE && col >= 0 && col < SIZE;
}

// Squares are named like on a real board: columns a-h, rows 1-8 from the top.
export function squareName(row, col) {
  return String.fromCharCode(97 + col) + (row + 1);
}

// The discs the player to move would flip by playing at (row, col), as [row, col] pairs.
// An empty list means the move is not legal.
export function flipsFor(game, row, col) {
  const { board, turn } = game;
  if (!onBoard(row, col) || board[row][col] !== null) return [];

  const flips = [];
  for (const [dr, dc] of DIRECTIONS) {
    const line = [];
    let r = row + dr;
    let c = col + dc;
    while (onBoard(r, c) && board[r][c] === opponent(turn)) {
      line.push([r, c]);
      r += dr;
      c += dc;
    }
    // A run of opponent discs only flips if one of the mover's own discs closes it.
    if (line.length > 0 && onBoard(r, c) && board[r][c] === turn) flips.push(...line);
  }
  return flips;
}

// Every square the player to move can play, as [row, col] pairs.
export function legalMoves(game) {
  const moves = [];
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      if (flipsFor(game, row, col).length > 0) moves.push([row, col]);
    }
  }
  return moves;
}

// Plays a move for the player whose turn it is and returns the new game.
export function play(game, row, col) {
  if (game.over) throw new Error('The game is over');
  const flips = flipsFor(game, row, col);
  if (flips.length === 0) throw new Error(`Illegal move at ${squareName(row, col)}`);

  const board = game.board.map((line) => line.slice());
  board[row][col] = game.turn;
  for (const [r, c] of flips) board[r][c] = game.turn;

  const next = { ...game, board, turn: opponent(game.turn), lastMove: [row, col], passed: null };
  if (legalMoves(next).length > 0) return next;

  // The opponent has no legal move, so they pass and the same player goes again,
  // unless neither player can move, which ends the game.
  const again = { ...next, turn: game.turn };
  if (legalMoves(again).length > 0) return { ...again, passed: next.turn };
  return { ...next, over: true };
}

// Ends the game because `player` ran out of time.
export function endOnTime(game, player) {
  return { ...game, over: true, timedOut: player };
}

export function score(game) {
  let black = 0;
  let white = 0;
  for (const line of game.board) {
    for (const square of line) {
      if (square === BLACK) black++;
      else if (square === WHITE) white++;
    }
  }
  return { black, white };
}

// The winner of a finished game, or null for a draw. Running out of time
// loses whatever the disc count; otherwise the player with more discs wins.
export function winner(game) {
  if (game.timedOut) return opponent(game.timedOut);
  const { black, white } = score(game);
  if (black === white) return null;
  return black > white ? BLACK : WHITE;
}
