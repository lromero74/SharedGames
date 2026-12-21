import { manuals } from '../../dist/card-manuals.js';
import { backFan, syncCards } from '../card-table/rows.js';
import { aiRoomBid, getRoomValidPlays, createRoomGame, nextRoomRound, roomLegalActions, applyRoomAction, spadesRoomEngine, trickWinner, sanitizeRoomForGuest, buildMatchResult } from '../../dist/engines/spades/index.js';
import { createHostRoom } from '../../dist/protocol/hostRoom.js';
import { cardArt, cardLabel } from '../card-table/card-art.js';
const $ = s => document.querySelector(s);
import { mountTable, felt } from '../card-table/shell.js';
const params = new URLSearchParams(location.search);
const guest = params.get('seat') === '2';
const table = mountTable($('#table-root'), {
  name: 'Spades', nextAI, isGuest:guest, multiplayer:params.get('mode')==='duo',
  hint(){
    if(!view||busy||duo)return;
    const moves=roomLegalActions(view,seatRef);
    if(!moves.length)return;
    const key=view.hands[0].map(cardLabel).join(',')+view.phase;
    if(view.phase==='bidding'){
      const bid=aiRoomBid(view.hands[0]);
      return {key,target:$('#place-bid'),title:'Bid '+bid,why:'Estimate your tricks from high cards and long suits. Your bid adds to your partner’s target.',act:()=>send({type:'bid',bid})};
    }
    const move=moves[0],card=view.hands[0][move.cardIndex],lead=view.currentTrick[0]?.card.suit;
    const why=lead?(card.suit===lead?'You have '+lead+', so you must follow suit.':'You have no '+lead+', so you may play any suit.'):(view.spadesBroken?'You lead and spades are broken. Any suit is legal.':card.suit==='spades'?'You hold only spades, so you can lead one.':'Spades are unbroken. Lead another suit while you have one.');
    return {key,target:$('#hand').children[move.cardIndex],title:'Play '+cardLabel(card),why,act:()=>send(move)};
  },
  manual: manuals.spades,
  meta: `<span id="round-label">ROUND 01</span><span class="separator">/</span><span>FIRST TO 500</span>`,
  body: `   <section class="scoreboard" aria-label="Team scores"><div><span class="score-dot ours"></span><span>YOUR TEAM</span><strong id="our-score">0</strong></div><span class="score-rule"></span><div><span class="score-dot theirs"></span><span>OPPONENTS</span><strong id="their-score">0</strong></div></section>
   <div class="table-wrap">${felt('<div id="trick" class="trick" aria-label="Current trick"></div>')}
    <div class="seat north" data-seat="2"></div><div class="seat west" data-seat="3"></div><div class="seat east" data-seat="1"></div>
    <div class="table-caption"><span id="trick-label">THE TABLE IS YOURS</span><span id="trump-label">♠ SPADES ARE TRUMP</span></div>
   </div>
   <div class="play-zone"><div class="player-strip"><div class="identity"><span class="avatar you">Y</span><div><strong id="you-label">You</strong><span id="you-stats">South · Your team</span></div></div><div class="turn-status"><span class="live-dot"></span><span id="status" role="status" aria-live="polite">Make your bid</span></div><span id="hand-count" class="hand-count">13 CARDS</span></div><div id="hand" class="hand" aria-label="Your cards"></div><div id="actions" class="actions"></div></div>
`,
  footer: `<span><i class="connection-dot"></i> <span id="connection">LOCAL TABLE · 3 AI PLAYERS</span></span><span class="footer-tip">Follow suit. Play your hand.</span><button id="multiplayer">Test with a partner ↗</button><button id="new-table">New table</button>`,
  onClose() { $('.launch').focus(); }
});
const { dialog } = table;
const duo = guest || params.get('mode') === 'duo';
const roomId = params.get('room') || crypto.randomUUID();
const localSeat = guest ? 2 : 0;
const names = [guest ? 'Host' : 'You', 'East', guest ? 'You' : duo ? 'Partner' : 'North', 'West'];
const seatRef = `seat:${localSeat}`;
const channel = new BroadcastChannel(`sharedgames-table-lab:${roomId}`);
let room, view, trickTimer, busy = false, displayedTrick = [], lastCompleted = 0;
let listener = () => {};
let connected = false;
let lastHostSeen = 0;
// Development-only same-browser transport. Production adapters supply authenticated
// seat identity and direct state delivery through the host app's existing transport.
const transport = {
  isHost: !guest, playerRef: seatRef,
  send(message) {
    if (!guest) listener(seatRef, message);
    else channel.postMessage({kind:'intent', from:seatRef, message});
  },
  sendTo(to, message) { if (duo && to === 'seat:2') channel.postMessage({kind:'direct', to, message}); },
  onMessage(callback) { listener = callback; return () => { listener = () => {}; }; }
};
channel.onmessage = ({data}) => {
  if (!data || typeof data !== 'object') return;
  if (!guest && duo && data.kind === 'join') {
    connected = true; $('#connection').textContent = 'LOCAL PARTNER CONNECTED · 2 AI PLAYERS';
    room?.syncGuest('seat:2');
  } else if (!guest && duo && data.kind === 'intent' && data.from === 'seat:2') {
    if (busy) return;
    listener('seat:2', data.message);
  } else if (guest && data.kind === 'direct' && data.to === seatRef) {
    lastHostSeen = Date.now(); connected = true;
    $('#connection').textContent = 'CONNECTED TO LOCAL HOST · NORTH SEAT';
    listener('seat:0', data.message);
  }
};
function startTable() {
  clearTimeout(trickTimer);
  room?.dispose(); busy = false; lastCompleted = 0; displayedTrick = [];
  const initial = createRoomGame(undefined,{humanSeats:duo?[0,2]:[0],teams:[[0,2],[1,3]],variantFlags:[]});
  room = createHostRoom(initial, {
    engine:spadesRoomEngine, apply:applyRoomAction, transport,
    seats:[0,1,2,3].map(s=>({ref:`seat:${s}`,kind:initial.humanSeats.includes(s)?'human':'ai'})),
    onState(state) { acceptState(state); },
  });
  if (!guest) acceptState(initial);
  else {
    view = null; $('#status').textContent = 'Waiting for the host table…';
    $('#actions').textContent = 'Keep the host tab open on this browser.';
    $('#connection').textContent = 'CONNECTING TO LOCAL HOST';
    channel.postMessage({kind:'join'});
  }
}
function acceptState(state) {
  // The host view also goes through seat sanitization before rendering.
  view = guest ? state : sanitizeRoomForGuest(state, seatRef);
  if (state.phase === 'bidding') {
    lastCompleted = 0;
    busy = false;
    clearTimeout(trickTimer);
  }
  if (state.completedTricks.length > lastCompleted) {
    lastCompleted = state.completedTricks.length;
    displayedTrick = state.completedTricks.at(-1);
    busy = true; render();
    $('#status').textContent = `${names[trickWinner(displayedTrick)]} won the trick`;
    clearTimeout(trickTimer);
    trickTimer = setTimeout(()=>{busy=false;displayedTrick=[];render();table.update();},1500);
  } else { if (!busy) displayedTrick = state.currentTrick; render(); table.update(); }
}
function nextAI() {
  if (guest || busy || !dialog.open || !room) return;
  const state = room.state;
  let seat = state.phase === 'bidding'
    ? [1,2,3].find(s=>!state.humanSeats.includes(s)&&state.bids[s]===null)
    : state.phase === 'playing' && !state.humanSeats.includes(state.currentPlayer) ? state.currentPlayer : undefined;
  if (seat === undefined) return;
  const choices = state.phase === 'bidding' ? 14 : getRoomValidPlays(state, seat).length;
  return { key:state, choices, act:()=>room.runAiSeat(`seat:${seat}`) };
}
function send(action) {
  if (busy || !view) return;
  if (!roomLegalActions(view,seatRef).some(a=>JSON.stringify(a)===JSON.stringify(action))) return;
  room.sendIntent(action);
}
function render() {
  if (!view) return;
  const s=view;
  $('#round-label').textContent = `ROUND ${String(s.roundNumber+(s.phase==='roundOver'?0:1)).padStart(2,'0')}`;
  $('#our-score').textContent = s.teamScores[0]; $('#their-score').textContent=s.teamScores[1];
  $('#you-label').textContent=guest?'You · North':'You';
  $('#you-stats').textContent=`${guest?'North':'South'} · ${s.tricksTaken[localSeat]} taken / ${s.bids[localSeat]??'—'} bid`;
  const positions=guest?[[0,'north'],[1,'west'],[3,'east']]:[[2,'north'],[3,'west'],[1,'east']];
  for (const [seat,pos] of positions) {
    const target=$(`.seat.${pos}`), partner=seat%2===0;
    const count=13-s.completedTricks.length-s.currentTrick.filter(p=>p.player===seat).length;
    const name=guest&&seat===0?'Host':names[seat];
    target.classList.toggle('active',s.phase==='playing'&&s.currentPlayer===seat&&!busy);
    target.innerHTML=`<div class="seat-info"><span class="avatar ${partner?'':'theirs'}">${name[0]}</span><div><strong>${name} ${partner?'<span style="color:#c7b178">· PARTNER</span>':''}</strong><small>${s.tricksTaken[seat]} taken <span style="opacity:.4">/</span> ${s.bids[seat]??'—'} bid</small></div></div>${backFan(count)}`;
  }
  const offsets=[[0,40], [54,0], [0,-40],[-54,0]];
  const turnOffset=guest?2:0;
  const trickContainer=$('#trick');
  // Keep existing nodes to avoid replaying animation on every state snapshot.
  const existing=new Map([...trickContainer.children].map(el=>[el.dataset.key,el]));
  const children=[];
  for (const play of displayedTrick) {
    const key=`${s.roundNumber}:${play.player}:${play.card.suit}:${play.card.rank}`;
    let node=existing.get(key);
    if (!node) {
      node=document.createElement('div');node.className='played card-surface';node.dataset.key=key;
      const pos=(play.player-turnOffset+4)%4,[x,y]=offsets[pos];
      node.style.cssText=`--x:${x}%;--y:${y}%;--rot:${[-8,9,5,-11][pos]}deg;--from-x:${[0,150,0,-150][pos]}px;--from-y:${[120,0,-100,0][pos]}px`;
      node.innerHTML=cardArt(play.card);node.setAttribute('aria-label',`${names[play.player]}: ${cardLabel(play.card)}`);
    }
    children.push(node);
  }
  syncCards(trickContainer, children);
  $('.table-brand').style.opacity=displayedTrick.length?'.24':'1';
  $('#trick-label').textContent=busy?'TRICK COMPLETE':`TRICK ${Math.min(13,s.completedTricks.length+1)} OF 13`;
  $('#trump-label').textContent=s.spadesBroken?'♠ SPADES BROKEN':'♠ SPADES NOT YET BROKEN';
  const legal=roomLegalActions(s,seatRef);
  const hand=s.hands[localSeat];$('#hand-count').textContent=`${hand.length} CARDS`;
  const nodes=new Map([...$('#hand').children].map(el=>[el.dataset.card,el]));
  const handNodes=hand.map((card,index)=>{
    const key=`${card.suit}:${card.rank}`;let el=nodes.get(key);
    if (!el){el=document.createElement('button');el.className='hand-card card-surface';el.dataset.card=key;el.innerHTML=cardArt(card);}
    const canPlay=!busy&&legal.some(a=>a.type==='play'&&a.cardIndex===index);
    el.disabled=!canPlay;el.classList.toggle('inspectable',s.phase==='bidding');
    el.setAttribute('aria-label',`${cardLabel(card)}${canPlay?', play card':''}`);
    el.title=cardLabel(card);
    const middle=(hand.length-1)/2,distance=index-middle;
    if (el.dataset.layout !== index + "/" + hand.length) {
      el.dataset.layout = index + "/" + hand.length;
      el.style.cssText=`--i:${index};--angle:${distance*2}deg;--arc:${distance*distance*.48}px`;
    }
    el.onclick=()=>send({type:'play',cardIndex:index});return el;
  });
  syncCards($('#hand'), handNodes);
  if (!busy && s.phase === 'bidding' && s.bids[localSeat] === null && $('#bid')) return;
  const actions=$('#actions');actions.replaceChildren();
  if(busy) {$('#status').textContent=`${names[trickWinner(displayedTrick)]} won the trick`;actions.textContent='Collecting the trick…';}
  else if(s.phase==='bidding'&&s.bids[localSeat]===null) {
    $('#status').textContent='How many tricks will you take?';
    actions.innerHTML=`<label>Your bid <select id="bid" aria-label="Number of tricks to bid">${Array.from({length:14},(_,i)=>`<option value="${i}" ${i===3?'selected':''}>${i===0?'Nil (0)':i}</option>`).join('')}</select></label><button class="primary" id="place-bid">Place bid →</button><span class="action-note">Bid what you can win. Spades are always trump.</span>`;
    $('#place-bid').onclick=()=>send({type:'bid',bid:Number($('#bid').value)});
  } else if(s.phase==='roundOver'||s.phase==='gameOver') {
    $('#status').textContent=s.phase==='gameOver'?`${s.teamScores[0]>s.teamScores[1]?'Your team wins!':'Opponents win!'}`:'Round complete';
    // Generic host outcome (host tab only): terminal engine state → one
    // MatchResult per deal, at-most-once via the shell. The guest tab never
    // reports; abandoning the dialog reports nothing.
    if(s.phase==='gameOver'&&!guest&&room)table.finish(buildMatchResult(room.state,table.appId,[0,1,2,3].map(n=>({ref:`seat:${n}`,kind:room.state.humanSeats.includes(n)?'human':'ai'}))));
    if(!guest){const b=document.createElement('button');b.className='primary';b.textContent=s.phase==='gameOver'?'Play again →':'Deal next round →';b.onclick=()=>{if(s.phase==='gameOver'){startTable();table.newDeal();}else room.setState(nextRoomRound(room.state));};actions.append(b);}
    else actions.textContent='Waiting for the host to deal.';
  } else if(s.phase==='bidding') {$('#status').textContent='Waiting for the other bids';actions.textContent='Your bid is in. Get ready to play.';}
  else {
    const yours=s.currentPlayer===localSeat;$('#status').textContent=yours?'Your turn · choose a card':`${names[s.currentPlayer]} is thinking…`;
    actions.textContent=yours?(s.currentTrick.length?'Follow the lead suit if you can. Highlighted cards are playable.':'You lead. Choose a highlighted card.'):'Settle in. Your hand is ready.';
  }
}
function openGame(){table.open();if(!room)startTable();else table.update();}
$('.launch').onclick=openGame;
$('#new-table').hidden=guest;$('#new-table').onclick=()=>{if(confirm('Start a new table? This replaces the current local match.'))startTable();};
$('#multiplayer').hidden=guest;
$('#multiplayer').onclick=()=>{
  if(!duo){const url=new URL(location.href);url.search='';url.searchParams.set('mode','duo');url.searchParams.set('room',crypto.randomUUID());url.searchParams.set('launch','1');location.assign(url);return;}
  const url=new URL(location.href);url.searchParams.set('seat','2');url.searchParams.set('launch','1');window.open(url,'_blank','noopener');
};
if(duo&&!guest){$('#connection').textContent='LOCAL PARTNER TABLE · OPEN PARTNER TAB';$('#multiplayer').textContent='Open partner tab ↗';}
if(guest)openGame();else if(params.has('launch'))openGame();
const heartbeat=setInterval(()=>{if(guest){channel.postMessage({kind:'join'});if(connected&&Date.now()-lastHostSeen>9000){$('#connection').textContent='HOST UNAVAILABLE · KEEP HOST TAB OPEN';}}},3000);
window.addEventListener('pagehide',()=>{clearInterval(heartbeat);clearTimeout(trickTimer);room?.dispose();channel.close();});
