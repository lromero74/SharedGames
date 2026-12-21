// Generic host outcome contract: sink semantics + envelope (node, no DOM).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createOutcomeSink, envelopeMatchResult } from './surface.js';

const match = () => ({
  gameId: 'war',
  rulesVersion: 1,
  appId: 'table-lab',
  seats: [
    { ref: 'seat:0', kind: 'human', placement: 1, score: 30 },
    { ref: 'seat:1', kind: 'ai', placement: 2, score: 22 },
  ],
  variantFlags: [],
});

test('finish delivers at most once per deal; newDeal/reset re-arms', () => {
  const seen = [];
  const sink = createOutcomeSink((r) => seen.push(r));
  assert.equal(sink.settled, false);
  assert.equal(sink.finish(match()), true);
  assert.equal(sink.settled, true);
  assert.equal(sink.finish(match()), false); // swallowed, not delivered
  assert.equal(seen.length, 1);
  sink.reset();
  assert.equal(sink.finish(match()), true);
  assert.equal(seen.length, 2);
});

test('missing report callback never throws; finish still settles', () => {
  const sink = createOutcomeSink(undefined);
  assert.equal(sink.finish(match()), true);
  assert.equal(sink.finish(match()), false);
});

test('throwing report callback is contained; delivery counts once', () => {
  const sink = createOutcomeSink(() => { throw new Error('host blew up'); });
  assert.equal(sink.finish(match()), true);
  assert.equal(sink.settled, true);
});

test('shell-owned envelope fields win over stale engine values', () => {
  const stale = { ...match(), dealId: 'stale-deal', finishedAt: 0 };
  const out = envelopeMatchResult(stale, 'deal-9');
  assert.equal(out.dealId, 'deal-9');
  assert.ok(out.finishedAt > 0);
});

test('abandon rule: no finish() means no delivery', () => {
  const seen = [];
  const sink = createOutcomeSink((r) => seen.push(r));
  // Dialog closed without finish() — nothing was ever reported.
  assert.equal(sink.settled, false);
  assert.deepEqual(seen, []);
});

test('envelope preserves the engine result; adds only routing facts', () => {
  const before = Date.now();
  const out = envelopeMatchResult(match(), 'deal-1');
  assert.equal(out.gameId, 'war');
  assert.equal(out.rulesVersion, 1);
  assert.equal(out.appId, 'table-lab');
  assert.deepEqual(out.seats, match().seats);
  assert.deepEqual(out.variantFlags, []);
  assert.equal(out.dealId, 'deal-1');
  assert.ok(typeof out.finishedAt === 'number' && out.finishedAt >= before);
});
