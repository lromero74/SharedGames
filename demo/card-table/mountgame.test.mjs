// mountGame addressing: stable engine gameId in, polished table out, no lobby.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mountGame } from './mount.js';
import { tables } from './tables.js';

test('unknown game ids throw — no lobby, no fallback', async () => {
  await assert.rejects(() => mountGame({}, { gameId: 'no-such-game' }), /unknown game/);
  await assert.rejects(() => mountGame({}, {}), /unknown game/);
  await assert.rejects(() => mountGame({}, null), /unknown game/);
});

test('registry addresses war by its stable engine gameId', () => {
  assert.equal(typeof tables.war, 'function');
});

test('hosts reach mountGame through the package subpath (self-reference, as installed)', async () => {
  const pkg = await import('shared-games/mount');
  assert.equal(typeof pkg.mountGame, 'function');
  await assert.rejects(() => pkg.mountGame({}, { gameId: 'no-such-game' }), /unknown game/);
});
