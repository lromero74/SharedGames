import test from 'node:test';
import assert from 'node:assert/strict';
import { syncCards } from './rows.js';

test('room updates and a play leave retained cards attached', () => {
  const children = ['2C','5C','6C'].map(id => ({id}));
  const row = {
    children,
    removeChild(card) { children.splice(children.indexOf(card), 1); },
    insertBefore(card, next) {
      assert.ok(!children.includes(card), 'moving an existing card replays its animation');
      children.splice(next ? children.indexOf(next) : children.length, 0, card);
    }
  };
  const [two, five, six] = children;
  syncCards(row, [two, five, six]);
  syncCards(row, [two, six]);
  assert.deepEqual(children, [two, six]);
  const ace = {id:'AC'};
  syncCards(row, [two, six, ace]);
  assert.deepEqual(children, [two, six, ace]);
  syncCards(row, []);
  assert.equal(children.length, 0);
});
