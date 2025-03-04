// Othello rules. Nothing here touches the page, so it can be tested with `node --test`.

export const SIZE = 8;
export const BLACK = 'black';
export const WHITE = 'white';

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
