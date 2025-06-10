import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../src/settings.js';

function fakeStorage(initial = {}) {
  const data = { ...initial };
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, data };
}

test('defaults when nothing is saved, or there is no storage at all', () => {
  assert.deepEqual(loadSettings(fakeStorage()), DEFAULT_SETTINGS);
  assert.deepEqual(loadSettings(null), DEFAULT_SETTINGS);
});

test('saved settings come back', () => {
  const storage = fakeStorage();
  saveSettings({ ...DEFAULT_SETTINGS, showLegalMoves: false }, storage);
  assert.equal(loadSettings(storage).showLegalMoves, false);
});

test('damaged or unknown saved values are ignored', () => {
  assert.deepEqual(loadSettings(fakeStorage({ 'othello-settings': '{not json' })), DEFAULT_SETTINGS);
  assert.deepEqual(loadSettings(fakeStorage({ 'othello-settings': '{"showLegalMoves":"no","colour":"red"}' })), DEFAULT_SETTINGS);
  assert.deepEqual(loadSettings(fakeStorage({ 'othello-settings': '42' })), DEFAULT_SETTINGS);
});

test('a storage that refuses to save does not throw', () => {
  const storage = { getItem: () => null, setItem: () => { throw new Error('quota'); } };
  assert.doesNotThrow(() => saveSettings(DEFAULT_SETTINGS, storage));
});
