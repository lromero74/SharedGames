import test from 'node:test';
import assert from 'node:assert/strict';
import { catalog } from '../library.js';
import { launchCallbacks } from './launch.js';
import { placement } from './hints.js';
import { readFile } from 'node:fs/promises';

test('all lobby entries resolve to an engine and a manual',async()=>{
  assert.equal(Object.keys(catalog).length,21);
  for(const [id,[name,goal,guide]] of Object.entries(catalog)){
    assert.ok(name && goal);
    assert.ok(guide || ['war','spades'].includes(id));
    await import('../../dist/engines/'+id+'/index.js');
  }
});

test('Play preserves host-specific parameters, callback identity and return value',async()=>{
 const hook={onStartGame:async()=>({ok:true}),onEndGame(){},onRaceFinish(){}};
 const leave=()=>{};
 for(const args of [[],[hook],[4711,hook],...['vs','first_to_win','best_score','survival'].map(mode=>['room1',[3,7],{3:'North',7:'South'},mode,{seed:4711},leave])]){
   let calls=0;
   const finish=launchCallbacks({args,play(...received){
     calls++;assert.equal(received.length,args.length);
     received.forEach((p,i)=>assert.equal(p,args[i]));
     return hook;
   },leave:()=>assert.fail('unexpected leave')});
   assert.equal(finish('play'),hook);
   finish('leave');
   assert.equal(calls,1);
 }
});

test('Escape and Leave never start a game or invoke the charge hook',()=>{
 for(const result of ['leave','']){
   let left=0;
   const finish=launchCallbacks({play:()=>assert.fail('unexpected launch'),leave:()=>left++});
   finish(result);finish('play');assert.equal(left,1);
 }
});

test('hint rectangle stays inside viewport and outside the highlighted card',()=>{
 for(const [w,h] of [[320,568],[390,844],[844,390],[568,320],[768,1024],[1024,768],[1440,900]]){
   for(const x of [0,.5,1])for(const y of [0,.5,1]){
     const left=(w-85)*x,top=(h-119)*y;
     const [a,b,width,height]=placement({left,top,right:left+85,bottom:top+119},w,h);
     assert.ok(a>=0&&b>=0&&a+width<=w&&b+height<=h);
     assert.ok(a+width<=left||a>=left+85||b+height<=top||b>=top+119);
   }
 }
});

test('Spades card room link waits for Play and shared focus outline fits the header',async()=>{
 const read=path=>readFile(new URL(path,import.meta.url),'utf8');
 assert.doesNotMatch(await read('../../index.html'),/spades\/\?launch=1/);
 assert.match(await read('base.css'),/\.toolbar button:focus-visible\s*\{[^}]*outline-offset:\s*-/);
});

test('table neighbors reserve their space independently of hand, actions and status text', async () => {
  const read = path => readFile(new URL(path, import.meta.url), 'utf8');
  const games = await read('../games.css');
  const spades = await read('../spades/table.css');
  const war = await read('../war/index.html');
  assert.doesNotMatch(games, /\.rack:has\([^{}]*\{[^}]*width:/);
  for (const [css,selector] of [[games,'.rack'],[games,'.stats'],[spades,'.play-zone'],[war,'#result']]) {
    const blocks = css.split(selector).slice(1).filter(s => /^\s*\{/.test(s)).map(s => s.split('}')[0]);
    assert.ok(blocks.some(rule => /flex:\s*0 0 (?!auto)/.test(rule)), selector + ' must not grow with content');
  }
});

test('Memory deals every configured grid and Solitaire distinguishes recycle and empty', async()=>{
 const {newMemory,stockAction}=await import('./setup.js');
 const engine=await import('../../dist/engines/memory/index.js');
 for(const level of ['easy','medium','hard']){
  const {rows,cols}=engine.getGridDimensions(level);
  assert.equal(newMemory(engine,level).cards.length,rows*cols);
 }
 const solitaire=await import('../../dist/engines/solitaire/index.js');
 let s=solitaire.deal(solitaire.createDeck());
 while(s.stock.length)s=solitaire.drawFromStock(s);
 assert.equal(stockAction(s),'Recycle waste');
 assert.equal(stockAction(solitaire.drawFromStock(s)),'Draw stock');
 assert.equal(stockAction({...s,waste:[]}),'Empty stock');
});

test('every game ships a multi-section manual, including illustrated poker rankings',async()=>{
 const {manuals}=await import('shared-games/card-manuals');
 for(const key of Object.keys(catalog))assert.ok(manuals[key].steps.length>=3,key);
 const steps=manuals['texas-holdem'].steps;
 assert.equal(steps.filter(([, ,cards])=>cards?.length===5).length,10);
});

test('Cribbage lets the AI lead when the player deals',async()=>{
 const e=await import('../../dist/engines/cribbage/index.js');
 let s=e.createCribbageGame(()=>.25);
 s=e.submitCrib(e.toggleCribSelection(e.toggleCribSelection(s,0),1));
 assert.equal(s.currentPlayer,1);
 const next=e.runAiPegTurns(s);
 assert.equal(next.currentPlayer,0);
 assert.equal(next.pegHistory.length,1);
 assert.ok(e.getHumanPeggableCards(next).length);
});

test('hover never replaces a playing card background with generic button paint',async()=>{
 const css=await readFile(new URL('base.css',import.meta.url),'utf8');
 assert.doesNotMatch(css,/^button:hover\s*\{[^}]*background:/m);
 assert.match(css,/button:hover:where\(:not\(\.card-back,\.card-surface\)\)/);
});
