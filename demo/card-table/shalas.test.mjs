import test from 'node:test';
import assert from 'node:assert/strict';
import * as game from '../../dist/engines/shalas/index.js';
import { shalasRows } from './shalas.js';

test('Shalas presents pairs, blind stacks and singles in manual order',()=>{
 const deal=game.createShalasGame();
 const rows=shalasRows(deal);
 assert.deepEqual(rows.map(row=>row.piles.map(p=>p.cards.length)),[[2,2,2],[3,3,3,3],[1,1,1,1]]);
 assert.deepEqual(rows.map(row=>row.piles[0].cards.map(c=>c.faceUp)),[[false,true],[false,false,false],[true]]);
 assert.ok(rows.every(row=>!row.active));
 const table={...deal,hand:[],drawStack:[]};
 assert.equal(shalasRows(table)[0].active,true);
 const next=game.playFromPairRow(table,0,'faceUp');
 assert.equal(shalasRows(next)[0].piles[0].source.card,'faceDown');
});

test('empty piles keep their places and a seven can reach every exposed pile',()=>{
 const s=game.createShalasGame();
 const rows=shalasRows({...s,phase:'choose_selector',stackRow:[[],...s.stackRow.slice(1)],secondRow:s.secondRow.slice(1)});
 assert.ok(rows.every(row=>row.active));
 assert.equal(rows[1].piles[0].cards.length,0);
 assert.equal(rows[1].piles[1].source.stackIndex,1);
 assert.equal(rows[2].piles.length,4);
 assert.equal(rows[2].piles[3].cards.length,0);
});
