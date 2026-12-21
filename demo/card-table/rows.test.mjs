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

test('a deck shows exact counts with bounded physical depth, including zero',async()=>{
 const {stackDepth}=await import('./rows.js');
 assert.equal(stackDepth(0),0);
 assert.equal(stackDepth(1),0);
 assert.ok(stackDepth(25)>stackDepth(5));
 assert.ok(stackDepth(52)>stackDepth(25));
 assert.ok(stackDepth(312)<=16);
});

test('deck backs disappear when empty and counts follow the pile',async t=>{
 const {deckStack}=await import('./rows.js');
 const element=tag=>({
  tagName:tag.toUpperCase(),style:{setProperty(){}},
  setAttribute(key,value){this[key]=value},
  append(child){this.child=child}
 });
 const original=globalThis.document;
 globalThis.document={createElement:element};
 t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document});
 const holder=element('div');
 for(const n of [52,25,1,0]){
  const pile=deckStack(holder,'Draw',n,()=>{});
  assert.equal(pile.className.includes('card-back'),n>0);
  assert.equal(pile.tagName,n?'BUTTON':'DIV');
  assert.equal(pile.child.textContent,n);
  assert.equal(pile['aria-label'],'Draw · '+n+(n===1?' card':' cards'));
 }
});
