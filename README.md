# Othello

A two-player Othello game that runs in the browser. Two people take turns on the same computer.

## Running it locally

The game is plain HTML, CSS and JavaScript with no build step. It uses JavaScript modules,
which browsers refuse to load from a file opened directly, so serve the folder instead:

```
python3 -m http.server
```

Then open http://localhost:8000.
