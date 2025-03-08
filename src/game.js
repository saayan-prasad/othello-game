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
//   board: 8 rows of 8 squares, each BLACK, WHITE or null (empty)
//   turn:  the player to move
export function createGame() {
  const board = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  board[3][3] = WHITE;
  board[3][4] = BLACK;
  board[4][3] = BLACK;
  board[4][4] = WHITE;
  return { board, turn: BLACK };
}

function onBoard(row, col) {
  return row >= 0 && row < SIZE && col >= 0 && col < SIZE;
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
