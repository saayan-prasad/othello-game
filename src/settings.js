// Player preferences, kept in the browser's storage between visits.
// `storage` is window.localStorage in the page; tests pass in a fake one.

const KEY = 'othello-settings';

export const DEFAULT_SETTINGS = {
  showLegalMoves: true,
  lowTimeSound: true,
  moveSound: true,
};

// Unknown keys and values of the wrong type are ignored, so an old or
// damaged saved copy can never break the game.
export function loadSettings(storage) {
  const settings = { ...DEFAULT_SETTINGS };
  let saved;
  try {
    saved = JSON.parse(storage?.getItem(KEY) ?? 'null');
  } catch {
    return settings;
  }
  for (const [key, value] of Object.entries(saved ?? {})) {
    if (typeof value === typeof DEFAULT_SETTINGS[key]) settings[key] = value;
  }
  return settings;
}

export function saveSettings(settings, storage) {
  try {
    storage?.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Storage can be full or switched off; the settings still apply until the page is closed.
  }
}
