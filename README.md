# Othello

A two-player Othello game that runs in the browser. Two people take turns on the same computer,
with or without a chess clock.

**Play it:** https://saayan-prasad.github.io/othello-game/

## How to play

Black moves first. On your turn, place a disc so that it traps one or more straight lines
(across, down or diagonal) of your opponent's discs between it and another of your own discs.
Every trapped disc flips to your colour. If you can't trap anything, you pass and your opponent
plays again. The game ends when neither player can move, and whoever has more discs wins.

- Click a square to play there. Clicks on squares that aren't legal moves are ignored.
- The dot marks the last move played.
- **Undo** takes back moves one at a time.
- **New game** lets you pick a time control.
- **Settings:** show the legal moves as dots, play a sound when a disc is played, and tick once a
  second when the player to move has 10 seconds or less (all on at first). Settings are remembered
  by your browser.

## Time controls

- **Timeless:** no clocks.
- **1, 3, 5 or 10 minutes** per player, or a **custom** time of up to 60 minutes.
- Each player's **first move is untimed**: your clock starts on your second move.
- An optional **increment** of up to 60 seconds is added to your clock after each of your timed moves.

Only the player to move loses time, and running out of time loses the game whatever the score.
**Pause** stops both clocks and hides the board. Undo in a timed game hands the clock back, but
time already used is not refunded. No clock can ever hold more than an hour.

## Running it locally

The game is plain HTML, CSS and JavaScript with no build step. It uses JavaScript modules,
which browsers refuse to load from a file opened directly, so serve the folder instead:

```
python3 -m http.server
```

Then open http://localhost:8000.

## Running the tests

The game rules and the clock have tests that use Node's built-in test runner, so there is
nothing to install besides [Node.js](https://nodejs.org):

```
node --test
```

## How it's organised

| File | What it does |
| --- | --- |
| `src/game.js` | The rules: legal moves, flipping, passing, game over, scoring. No page code. |
| `src/clock.js` | The chess clock, with the one-hour limit. No page code. |
| `src/ui.js` | Draws the board, players, clocks and status line. |
| `src/sound.js` | The move sound and the low-time tick, made with the Web Audio API. |
| `src/settings.js` | Saves the player's settings in the browser. No page code. |
| `src/main.js` | Connects the rules and the clock to the page. |
| `test/` | Tests for `game.js`, `clock.js` and `settings.js`. |
| `favicon.svg` | The icon shown in the browser tab. |
