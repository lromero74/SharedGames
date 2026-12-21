import test from 'node:test';
import assert from 'node:assert/strict';
import { createPacer, thinkTime } from './pace.js';

test('each successive AI gets a separate pause, syncs do not restart it, stale turns cannot play', () => {
  const queue = new Map();
  const clock = {
    setTimeout(fn, ms) { assert.ok(ms>=1100 && ms<=2930); queue.set(fn, ms); return fn; },
    clearTimeout(fn) { queue.delete(fn); }
  };
  let turn = 0;
  const played = [];
  const pace = createPacer(() => turn < 4 ? {
    key: turn, choices: 4, act() { played.push(turn++); }
  } : null, clock);
  const first = () => queue.keys().next().value;
  pace.update();
  const original = first();
  pace.update();
  assert.equal(first(), original);
  assert.deepEqual(played, []);
  queue.delete(original);
  original();
  assert.deepEqual(played, [0]);
  const stale = first();
  turn = 2;
  pace.update();
  stale();
  assert.deepEqual(played, [0]);
  const delayed = first();
  pace.cancel();
  delayed();
  assert.equal(queue.size, 0);
  assert.deepEqual(played, [0]);
  assert.ok(thinkTime(13,()=>0) > thinkTime(1,()=>0));
});

test('changing speed scales remaining thinking time and never duplicates a play', () => {
  let now = 0, active, moves = 0;
  const clock = {
    performance: {now: () => now},
    setTimeout(fn, ms) { return active = {fn, ms}; },
    clearTimeout() { active = null; }
  };
  const pace = createPacer(() => moves < 2 && {key:moves, act:()=>moves++}, clock);
  pace.update();
  const original = active;
  now = 100;
  pace.setSpeed(2);
  assert.equal(active.ms, (original.ms - 100) / 2);
  now += 50;
  pace.setSpeed(4);
  assert.equal(active.ms, (original.ms - 200) / 4);
  original.fn();
  assert.equal(moves, 0);
  active.fn();
  assert.equal(moves, 1);
  assert.ok(active.ms >= 275 && active.ms <= 512.5);
  const fast = active;
  pace.setSpeed(1);
  assert.equal(active.ms, fast.ms * 4);
  active.fn();
  assert.equal(moves, 2);
  assert.equal(active, null);
});

test('difficulty reaction delay respects the common speed control',()=>{
 let delay;
 const clock={setTimeout(_,ms){delay=ms},clearTimeout(){},performance:{now:()=>0}};
 const pace=createPacer(()=>({key:1,delay:800}),clock);
 pace.update();
 assert.equal(delay,800);
 pace.setSpeed(4);
 assert.equal(delay,200);
});
