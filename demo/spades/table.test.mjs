import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { cardArt, cardLabel } from '../card-table/card-art.js';
import { createDeck } from '../../dist/utils/cards.js';
import { createRoomGame, spadesRoomEngine, applyRoomAction, roomLegalActions, nextRoomRound } from '../../dist/engines/spades/index.js';
import { createHostRoom } from '../../dist/protocol/hostRoom.js';
import { mulberry32 } from '../../dist/protocol/rng.js';

test('all 52 canonical cards have distinct, self-contained vector faces and accessible names',()=>{
 const cards=createDeck(),faces=cards.map(cardArt),labels=cards.map(cardLabel);
 assert.equal(new Set(faces).size,52);assert.equal(new Set(labels).size,52);
 for (const face of faces) {
  assert.match(face,/viewBox="0 0 180 252"/);assert.doesNotMatch(face,/(?:href|src)="https?:|undefined|NaN/);
 }
 for(const card of cards)assert.match(cardArt(card),new RegExp(card.suit==='hearts'||card.suit==='diamonds'?'#aa2737':'#172b36'));
});

test('the prototype uses its room engine through a full human/AI round and sanitized guest replay',()=>{
 let callback=()=>{},guestView=null;
 const initial=createRoomGame(mulberry32(103),{humanSeats:[0,2],teams:[[0,2],[1,3]],variantFlags:[]});
 const room=createHostRoom(initial,{
  engine:spadesRoomEngine,apply:applyRoomAction,
  seats:[0,1,2,3].map(s=>({ref:`seat:${s}`,kind:s%2===0?'human':'ai'})),
  transport:{isHost:true,playerRef:'seat:0',send:m=>callback('seat:0',m),sendTo:(to,m)=>{if(to==='seat:2')guestView=m.state;},onMessage:cb=>{callback=cb;return()=>{};}}
 });
 const envelope=action=>({gameId:'spades',rulesVersion:spadesRoomEngine.rulesVersion,action});
 room.syncGuest('seat:2');
 assert.equal(guestView.hands[2].length,13);
 assert.deepEqual(guestView.hands.filter((_,i)=>i!==2),[[],[],[]]);
 callback('seat:2',envelope({type:'play',cardIndex:0}));
 assert.equal(room.state,initial,'illegal out-of-phase intent must not mutate the match');
 room.sendIntent({type:'bid',bid:3});callback('seat:2',envelope({type:'bid',bid:3}));
 room.runAiSeat('seat:1');room.runAiSeat('seat:3');
 let moves=0;
 while(room.state.phase==='playing'&&moves++<60){
  const s=room.state,seat=s.currentPlayer;
  if(seat%2===1)assert.equal(room.runAiSeat(`seat:${seat}`),true);
  else {
   const action=roomLegalActions(s,`seat:${seat}`)[0];assert.ok(action);
   if(seat===0)room.sendIntent(action);else callback('seat:2',envelope(action));
  }
  assert.deepEqual(guestView.hands.filter((_,i)=>i!==2),[[],[],[]]);
 }
 assert.equal(moves,52);assert.equal(room.state.phase,'roundOver');
 assert.equal(room.state.completedTricks.length,13);
 assert.equal(room.state.tricksTaken.reduce((a,b)=>a+b,0),13);
 room.setState(nextRoomRound(room.state,mulberry32(104)));
 assert.equal(room.state.phase,'bidding');assert.equal(guestView.hands[2].length,13);
 room.dispose();
});

test('UI never reads opponent hands, and includes modal, responsive and reduced-motion behavior',async()=>{
 const js=await readFile(new URL('./table.js',import.meta.url),'utf8');
 const css=await readFile(new URL('./table.css',import.meta.url),'utf8');
 const html=await readFile(new URL('../card-table/shell.js',import.meta.url),'utf8');
 assert.match(js,/sanitizeRoomForGuest\(state, seatRef\)/);
 assert.doesNotMatch(js,/\.hands\[seat\]/);
 assert.match(html,/<dialog id="game" aria-labelledby="game-title">/);
 assert.match(html,/dialog\.showModal\(\)/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/orientation:landscape/);
 assert.match(await readFile(new URL('../card-table/base.css',import.meta.url),'utf8'),/100dvh/);
});

test('touching a card cannot change the paint order of the fan', async () => {
  const css = await readFile(new URL('./table.css', import.meta.url), 'utf8');
  const rules = [...css.matchAll(/([^{}]*\.hand-card[^{}]*)\{([^{}]*)\}/g)];
  const interactive = rules.filter(([_, selector]) => /:hover|:focus|:active/.test(selector));
  assert.ok(interactive.length);
  for (const [, selector, styles] of interactive) {
    assert.doesNotMatch(styles, /z-index\s*:/, selector);
    if (/--lift:\s*-/.test(styles)) assert.match(selector, /:enabled/);
  }
});

test('launcher reserves space for navigation, game and footer in short landscape', async () => {
  const css = await readFile(new URL('./table.css', import.meta.url),'utf8');
  const rules = [...css.matchAll(/\.lobby(?:-copy| footer)?\s*\{([^{}]+)\}/g)];
  for (const [rule, declarations] of rules) {
    assert.doesNotMatch(declarations,/margin-top:\s*\d+vh|position:\s*absolute/,rule);
  }
  assert.match(css,/\.lobby\s*\{[^}]*grid-template-rows:\s*auto 1fr auto/);
  assert.match(css,/orientation:\s*landscape[^{}]*\{\s*\.lobby-copy\s*\{[^}]*grid-template-columns:/);
});

test('landscape keeps all face-down hands visible beside the trick', async () => {
  const css = await readFile(new URL('./table.css', import.meta.url),'utf8');
  for (const [,selector,body] of css.matchAll(/([^{}]*\.mini-hand[^{}]*)\{([^{}]+)\}/g)) {
    assert.doesNotMatch(body,/display:\s*none/,selector);
  }
});
