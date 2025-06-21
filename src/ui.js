// Drawing the game on the page. These functions read the game and update
// the page; they never change the game itself.

import { SIZE, BLACK, WHITE, score, winner, squareName, legalMoves } from './game.js';
import { formatTime } from './clock.js';

const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');

const NAMES = { [BLACK]: 'Black', [WHITE]: 'White' };

// Creates the 64 squares once. onSquareClick(row, col) is called when one is clicked.
export function buildBoard(onSquareClick) {
  for (let row = 0; row < SIZE; row++) {
    for (let col = 0; col < SIZE; col++) {
      const square = document.createElement('button');
      square.type = 'button';
      square.className = 'square';
      square.dataset.row = row;
      square.dataset.col = col;
      square.addEventListener('click', () => onSquareClick(row, col));
      boardEl.append(square);
    }
  }
}

// Only squares whose contents changed are redrawn, so a new disc can animate in
// and a captured one can flip. A fresh game (no move yet) is drawn without animation.
// With showLegalMoves, the squares the player to move can play on are marked.
export function renderBoard(game, { showLegalMoves = false } = {}) {
  const [lastRow, lastCol] = game.lastMove ?? [];
  const legal = new Set(showLegalMoves && !game.over ? legalMoves(game).map(([r, c]) => `${r},${c}`) : []);
  for (const square of boardEl.children) {
    const row = Number(square.dataset.row);
    const col = Number(square.dataset.col);
    const color = game.board[row][col] ?? '';
    const before = square.dataset.color ?? '';
    if (color !== before) {
      square.dataset.color = color;
      if (color && before) {
        flipDisc(square.querySelector('.disc'), color, row - (lastRow ?? row), col - (lastCol ?? col));
      } else {
        square.replaceChildren();
        if (color) {
          const disc = makeDisc(color);
          if (game.lastMove) disc.classList.add('place');
          square.append(disc);
        }
      }
    }
    square.classList.toggle('last', row === lastRow && col === lastCol);
    square.classList.toggle('hint', legal.has(`${row},${col}`));
    square.setAttribute('aria-label', `${squareName(row, col)} ${color || 'empty'}`);
  }
}

// A disc is drawn like a real one: a black face and a white face with a stack
// of thin layers between them as its edge, so it shows its thickness while it
// turns over. The white side is up when the whole coin is turned half a turn.
const EDGE_LAYERS = 12;

function makeDisc(color) {
  const disc = document.createElement('span');
  disc.className = `disc ${color}`;
  const coin = document.createElement('span');
  coin.className = 'coin';
  for (let i = 0; i < EDGE_LAYERS; i++) {
    const z = -1 + (2 * i) / (EDGE_LAYERS - 1); // from the white face (-1) to the black face (1)
    const layer = document.createElement('span');
    layer.className = `edge ${z > 0 ? 'edge-black' : 'edge-white'}`;
    layer.style.setProperty('--z', z.toFixed(3));
    coin.append(layer);
  }
  for (const side of ['black', 'white']) {
    const face = document.createElement('span');
    face.className = `face face-${side}`;
    coin.append(face);
  }
  disc.append(coin);
  return disc;
}

// Turns a disc over. It tips over away from the disc that captured it, like a
// real one pushed over by a finger, and discs further away start a little later,
// so a long line flips in a ripple. (dRow, dCol) is the way from that disc.
function flipDisc(disc, color, dRow, dCol) {
  const distance = Math.max(Math.abs(dRow), Math.abs(dCol));
  const axisX = distance ? -Math.sign(dRow) : 0;
  const axisY = distance ? Math.sign(dCol) : 1;
  disc.classList.remove('black', 'white', 'flip', 'place');
  void disc.offsetWidth; // restart the animation if this disc was flipping already
  disc.style.setProperty('--axis-x', axisX);
  disc.style.setProperty('--axis-y', axisX === 0 && axisY === 0 ? 1 : axisY);
  disc.style.setProperty('--delay', `${Math.max(0, distance - 1) * 60}ms`);
  disc.classList.add(color, 'flip');
}

// Disc counts, a highlight on the player to move, and a crown for the winner
// once the game is over (no crown after a draw).
export function renderPlayers(game) {
  const counts = score(game);
  const won = game.over ? winner(game) : null;
  for (const player of [BLACK, WHITE]) {
    const panel = document.getElementById(`player-${player}`);
    panel.classList.toggle('active', !game.over && game.turn === player);
    panel.querySelector('.crown').hidden = won !== player;
    document.getElementById(`count-${player}`).textContent = counts[player];
  }
}

export function statusText(game, clock) {
  if (game.timedOut) {
    return `Game over: ${NAMES[game.timedOut]} ran out of time. ${NAMES[winner(game)]} wins!`;
  }
  if (game.over) {
    const { black, white } = score(game);
    const won = winner(game);
    if (!won) return `Game over: it's a draw, ${black}–${white}.`;
    return `Game over: ${NAMES[won]} wins ${Math.max(black, white)}–${Math.min(black, white)}!`;
  }
  if (clock?.paused) return 'Paused. Press Resume to carry on.';
  if (game.passed) {
    return `${NAMES[game.passed]} has no legal move and passes. ${NAMES[game.turn]} to move again.`;
  }
  return `${NAMES[game.turn]} to move.`;
}

// The title and line of detail for the dialog shown when a game ends.
export function resultText(game) {
  const { black, white } = score(game);
  const discs = `${Math.max(black, white)}–${Math.min(black, white)}`;
  const won = winner(game);
  if (game.timedOut) {
    return { winner: won, title: `${NAMES[won]} wins on time!`, detail: `${NAMES[game.timedOut]} ran out of time.` };
  }
  if (!won) return { winner: null, title: "It's a draw", detail: `${black}–${white} on the board.` };
  return { winner: won, title: `${NAMES[won]} wins!`, detail: `${discs} on the board.` };
}

export function renderResult(game) {
  const { winner: won, title, detail } = resultText(game);
  document.getElementById('result-crown').hidden = !won;
  document.getElementById('result-title').textContent = title;
  document.getElementById('result-detail').textContent = detail;
}

export function renderStatus(game, clock) {
  statusEl.textContent = statusText(game, clock);
}

// Shows each player's remaining time, or hides the clocks in a timeless game.
export function renderClocks(clock) {
  for (const player of [BLACK, WHITE]) {
    const clockEl = document.getElementById(`clock-${player}`);
    clockEl.hidden = !clock;
    if (!clock) continue;
    const left = clock.timeLeft(player);
    clockEl.textContent = formatTime(left);
    clockEl.classList.toggle('running', clock.active === player && !clock.paused);
    clockEl.classList.toggle('low', left < 10_000);
  }
}

// Reads the new-game form: null for a timeless game, otherwise { timeMs, incrementMs }.
// Custom times are kept between 1 and 60 whole minutes and increments between
// 0 and 60 seconds, whatever was typed.
export function readTimeControl(form) {
  const data = new FormData(form);
  const choice = data.get('time');
  if (choice === 'none') return null;
  const minutes = choice === 'custom' ? clamp(Math.round(Number(data.get('custom-minutes'))), 1, 60) : Number(choice);
  const increment = clamp(Math.round(Number(data.get('increment'))), 0, 60);
  return { timeMs: minutes * 60_000, incrementMs: increment * 1000 };
}

function clamp(value, min, max) {
  return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
}
