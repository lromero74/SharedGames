import { newMemory, stockAction, difficulties } from './card-table/setup.js';
import { manuals } from '../dist/card-manuals.js';
import { catalog } from './library.js';
import { mountTable, felt } from './card-table/shell.js';
import { cardArt, cardLabel } from './card-table/card-art.js';
import { shalasRows } from './card-table/shalas.js';
import { backFan, deckStack } from './card-table/rows.js';
import { getRankDisplay as rank, SUITS, getSuitSymbol as suit } from '../dist/utils/cards.js';

const id = new URLSearchParams(location.search).get('game');
if (!Object.hasOwn(catalog,id) || ['war','spades'].includes(id)) throw Error('Choose a game from the card room.');
const e = await import('../dist/engines/'+id+'/index.js');
const [name] = catalog[id];
const guide=manuals[id].steps[0][1];
document.title = name + ' · SharedGames';
document.body.dataset.game=id;
const $ = q=>document.querySelector(q);
const solo = ['solitaire','freecell','shalas','video-poker','memory'].includes(id);
let suggestion, state, picked=[], origin, decision;
const seenFaces = new Map();
const visited = new Set();
const pileKey = s => JSON.stringify([s.tableau,s.freecells,s.foundations,s.stock,s.waste]);
const table=mountTable($('#root'),{
 name,hint:()=>suggestion&&{...suggestion,key:state},meta:solo?'SOLO':'LOCAL TABLE',
 manual:manuals[id],
 body:'<div class="stats"></div><div class="arena">'+felt('<div class="playfield"><div class="seats"></div><div class="board"></div></div>')+'</div><div class="rack"><div class="notice" role="status"></div><div class="hand"></div><div class="moves"></div></div>',
 footer:'<span id="score"></span><button id="restart">New game</button>',
 onClose:()=>location.assign('../'),
 nextAI:solo?null:()=>decision
});
const board=$('.board'), actions=$('.moves'), hand=$('.hand'), notice=$('.notice');
const levels=difficulties(id,e);
const difficulty=document.createElement('select');
if(levels.length){
 difficulty.setAttribute('aria-label','Difficulty · starts a new game');
 difficulty.title='Difficulty · starts a new game';
 for(const [value,text] of levels)add(difficulty,'option','',text).value=value;
 difficulty.value=levels.some(([v])=>v==='normal')?'normal':'easy';
 difficulty.onchange=start;
 $('#restart').before(difficulty);
}
const history=[];
let lastTap,started,elapsed=0;
const memoryKey='sharedgames:memory:v1';
let best={};
function memoryStatus(){
 const seconds=elapsed+(started?Math.floor((Date.now()-started)/1000):0);
 const time=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 status(state.moves+' moves · '+time);
 return seconds;
}
function saveMemory(){
 try{localStorage.setItem(memoryKey,JSON.stringify({level:difficulty.value,state,best,elapsed:memoryStatus()}))}catch{}
}
function restoreMemory(){
 try{
  const saved=JSON.parse(localStorage.getItem(memoryKey));
  if(!saved||!levels.some(([v])=>v===saved.level))return false;
  if(saved.state.cards.length!==2*e.getGridDimensions(saved.level).pairs)return false;
  difficulty.value=saved.level;
  best=saved.best;elapsed=saved.elapsed;state=saved.state;
  if(!e.checkGameComplete(state.cards)&&state.cards.some(c=>c.flipped||c.matched))started=Date.now();
  render();return true;
 }catch{return false}
}
const extra=document.createElement('select');
if(id==='blackjack'||id==='spoons'){
 const blackjack=id==='blackjack';
 extra.setAttribute('aria-label',blackjack?'Computer players':'Mode');
 for(const [key,label] of blackjack?[[0,'0 AI'],[1,'1 AI'],[2,'2 AI']]:[['turn-based','Turn-based'],['real-time','Real-time']])add(extra,'option','',label).value=key;
 extra.onchange=start;
 $('#restart').before(extra);
}
function start(){
 lastTap=null;history.length=0;started=id==='texas-holdem'?Date.now():0;elapsed=0;
 seenFaces.clear(); visited.clear();
 const init=Object.keys(e).find(k=>/^create.*Game$/.test(k)&&!k.includes('Vs'));
 const level=difficulty.value;
 state=id==='memory'?newMemory(e,level):
 id==='spoons'?e.createSpoonsGame(extra.value,level):
 id==='speed'?e.createSpeedGame(level):
 id==='blackjack'?e.createBlackjackGame(level,Number(extra.value)):
 id==='freecell'?e.dealFreecell():id==='solitaire'?e.deal(e.shuffleDeck(e.createDeck())):e[init]();
 if(id==='texas-holdem') state=e.startHand(state);
 picked=[]; origin=null; render();
}
function change(next){
 if(!next || next===state){notice.textContent='That move is unavailable. Try another card.';return}
 if(state.tableau||id==='shalas'){
  history.push(state);
  if(history.length>100)history.shift();
 }
 if(id==='texas-holdem'){
  const level=Math.min(9,Math.floor((Date.now()-started)/600000));
  if(next.blindLevel!==level)next=e.setBlinds(next,level);
 }
 if(state.tableau) visited.add(pileKey(state));
 state=next; picked=[]; origin=null; render();
}
const run=(fn,...args)=>()=>change(e[fn](state,...args));
function auto(fn,choices=3){
 const delay=id==='speed'?e.generateAiPlayDelay(state.difficulty):
  id==='spoons'?(state.phase==='spoonGrab'?e.getAiGrabDelays(state)[0]?.delay:state.mode==='real-time'?state.players[state.currentPlayer]?.cardEvalDelay:undefined):undefined;
 decision={key:state,choices,act:fn,delay};
}
function add(parent,tag,cls,text){
 const el=document.createElement(tag);el.className=cls;
 if(text!==undefined)el.textContent=text;
 parent.append(el);return el;
}
function button(text,act,enabled=true,parent=actions){
 const el=add(parent,'button','action',text);el.disabled=!enabled;el.onclick=act;return el;
}
function label(text){return add(board,'div','label',text)}
function row(){return add(board,'div','line')}
function card(parent,c,click,sel=false){
 const el=add(parent,click?'button':'div','piece '+(c?'card-surface':'card-back')+(sel?' selected':''));
 if(c?.rank===0)el.textContent='★ Joker';
 else if(c)el.innerHTML=cardArt(c);
 const title=c?(c.rank?cardLabel(c):'Joker'):'Face down';
 el.setAttribute('aria-label',title);
 if(click){el.onclick=click;el.setAttribute('aria-pressed',String(sel))}
 return el;
}
function spread(cards,title){
 if(title)label(title);
 const line=row();for(const c of cards)card(line,c);
}
function toggle(i){
 picked=picked.includes(i)?picked.filter(x=>x!==i):[...picked,i];render();
}
function showHand(cards,act,selected=picked,legal=null){
 const count=cards.length;
 hand.style.setProperty('--n',Math.max(1,count));
 cards.forEach((c,i)=>{
   const enabled=act&&(!legal||legal.includes(i));
   const el=card(hand,c,enabled?()=>act(i):null,selected.includes(i));
   if(act&&!enabled)el.classList.add('dim');
 });
}
function status(text){$('#score').textContent=text}
function seats(hands){
 hands.slice(1).forEach((h,i)=>{
 const p=i+1;
 const seat=add($('.seats'),'div','seat'+(state.currentPlayer===p?' active':''));
 add(seat,'span','', (['bridge','canasta','euchre'].includes(id)&&p===2?'Partner':'Seat '+(p+1))+' · '+h.length+(state.chips instanceof Array?' · '+state.chips[p]:''));
 if(id==='texas-holdem'){
  const note=state.foldedPlayers[p]?'Folded':state.allInPlayers[p]?'All in':'Bet '+state.bets[p];
  add(seat,'small','',(state.dealerIdx===p?'Dealer · ':'')+note);
  if(state.foldedPlayers[p])return;
 }
 seat.insertAdjacentHTML('beforeend',backFan(Math.min(h.length,13)));
 });
}
function discardPile(s){
 const line=row();const stock=s.stock||s.drawPile||s.drawStack;
 if(stock)deckStack(line,'Stock',stock.length);
 if(s.discardPile?.length)countedDiscard(line,s.discardPile);
}
function render(){
 suggestion=null;decision=null;
 for(const node of [board,hand,actions,$('.stats'),$('.seats')])node.replaceChildren();
 const s=state,p=s.phase,cp=s.currentPlayer,h=s.hands?.[0]||s.playerHand||s.hand||s.players?.[0]?.hand;
 const scores=s.teamScores||s.scores;
 status(scores?'Score   '+scores.join('  /  '):s.moves!==undefined?s.moves+' moves':name);
 notice.textContent=s.message||'';
 $('.stats').textContent=p?p.replace(/([A-Z])/g,' $1'):'';
 if(!solo && id!=='blackjack')seats(s.hands||s.players?.map(a=>a.hand)||[h,s.aiHand]);
 if(['gameOver','won','lost','handOver','roundOver'].includes(p)){
   if(s.community?.length)spread(s.community,'Community');
   if(s.showdownResults)for(const [i,cards] of s.hands.entries())if(!s.foldedPlayers[i])spread(cards,(i?'Seat '+(i+1):'You')+' · '+s.showdownResults[i].name);
   label(s.roundMessage||s.message||(s.winner===0?'You win':'Seat '+(s.winner+1)+' wins'));
   if(h)showHand(h);
   if(p==='roundOver'||p==='handOver')button('Next deal',run(e.nextHand?'nextHand':e.nextRound?'nextRound':'newRound'));
   else button('Play again',start);
 }else if(id==='solitaire'||id==='freecell') patience(s);
 else if(id==='memory') memory(s);
 else if(['blackjack','texas-holdem','video-poker'].includes(id))casino(s,p,h);
 else if(['bridge','hearts','euchre','cribbage'].includes(id))tricks(s,p,h,cp);
 else if(['rummy-500','gin-rummy','canasta'].includes(id))meld(s,p,h);
 else quick(s,p,h,cp);
 if(s.tableau||id==='shalas'){
  if(id==='solitaire'&&e.canAutoComplete(s)&&!e.checkWin(s))button('Finish',run('autoComplete'));
  const undo=button('Undo',()=>{
   if(state.tableau)visited.add(pileKey(state));
   state=history.pop();lastTap=null;origin=null;picked=[];render();
  },history.length>0);
  if(s.tableau&&!suggestion&&!origin&&!e.checkWin(s)){
   notice.textContent='No new move found. Try another route.';
   if(history.length)suggestion={target:undo,title:'Undo the last move',why:'The available moves lead back to positions you tried. Undo to look for a different way to uncover a card.',act:()=>undo.click()};
  }
  if(s.tableau)button('Hint',table.showHint,!!suggestion);
 }
 if(decision&&!actions.childElementCount&&!hand.querySelector('button')) add(actions,'span','thinking','Computer is thinking…');

 if(!suggestion&&!(id==='memory'&&e.checkGameComplete(s.cards))&&(!decision||id==='speed'||id==='spoons')&&!['gameOver','won','lost','handOver','roundOver'].includes(p)&&!s.tableau) suggest(s,p,h);
 table.update();
}

function casino(s,p,h){
 if(id==='video-poker'){
  status(s.credits+' credits · Bet '+s.bet+(s.deck.length?' · Deck '+s.deck.length:''));
  if(p==='betting'){
   label('Jacks or better');
   spread([10,11,12,13,1].map(rank=>({rank,suit:'spades'})),'Royal flush');
   for(let n=1;n<=Math.min(s.credits,5);n++)button('Bet '+n,run('setBet',n)).classList.toggle('chosen',s.bet===n);
   button('Deal',run('deal'));
  }else{
   const line=row();
   h.forEach((c,i)=>card(line,c,p==='dealt'?run('toggleHold',i):null,s.held[i]));
   if(p==='dealt')button('Draw',run('draw'));
   else button('Next hand',run('newHand'),s.credits>0);
  }
 }else if(id==='blackjack'){
  status(s.chips+' chips · Shoe '+s.shoe.length);
  if(p==='betting'){
   label('Blackjack pays 3 to 2');
   spread([null,null]);
   e.BET_SIZES.forEach(n=>button('Bet '+n,run('placeBet',n),s.chips>=n));
  }else{
   spread(s.dealerHand.map(c=>c.faceUp?c:null),'Dealer · '+e.scoreHand(s.dealerHand.filter(c=>c.faceUp)).total);
   s.aiPlayers.forEach((a,i)=>spread(a.cards,'Player '+(i+2)+' · '+e.scoreHand(a.cards).total+' '+a.result));
   s.playerHands.forEach((a,i)=>spread(a.cards,(s.activeHandIndex===i?'Your hand':'Hand '+(i+1))+' · '+e.scoreHand(a.cards).total+' · '+a.bet+' chips '+a.result));
   if(p==='insurance'){
    if(s.playerHasEvenMoney)button('Even money',run('takeEvenMoney'));
    button('Insurance',run('takeInsurance'));button('Decline',run('declineInsurance'));
   }else if(p==='playerTurn'){
    button('Hit',run('hit'));button('Stand',run('stand'));
    button('Double',run('doubleDown'),e.canDoubleDown(s));button('Split',run('split'),e.canSplit(s));
   }else if(p==='payout') button('Next hand',run('newRound'),!e.isGameOver(s));
   else auto(run(p==='dealerTurn'?'dealerStep':'aiStep'));
  }
 }else{
  status((s.dealerIdx===0?'Dealer · ':'')+'Chips '+s.chips[0]+' · Bet '+s.bets[0]);
  spread(s.community,'Pot · '+s.pot+' · Blinds '+s.smallBlind+' / '+s.bigBlind+' · To match '+s.currentBet+' · Deck '+s.deck.length);
  showHand(h);
  notice.textContent=s.lastAction||s.message;
  if(p==='showdown')auto(run('showdown'));
  else if(s.currentPlayer!==0)auto(run('aiAction'));
  else for(const a of e.getValidActions(s)){
   if(a==='raise'){
    const input=add(actions,'input','amount');input.type='number';input.min=input.value=e.getMinRaise(s);input.max=s.chips[0]+s.bets[0];input.setAttribute('aria-label','Raise to');
    button('Raise',()=>{if(input.reportValidity())run('raise',Number(input.value))()});
   }else button(a==='allIn'?'All in':a==='call'?'Call '+(s.currentBet-s.bets[0]):a,run(a));
  }
 }
}

function tricks(s,p,h,cp){
 if(id==='cribbage'){
  if(p==='pegging'&&cp===1){showHand(h);auto(run('runAiPegTurns'));return}
  if(s.cutCard)spread([s.cutCard,...s.pegCards.map(t=>t.card)],'Cut · Count '+s.pegTotal+' · Crib '+s.crib.length);
  else label(s.dealer?'Opponent’s crib':'Your crib');
  if(p==='discard'){
   showHand(h,i=>run('toggleCribSelection',i)(),s.selectedForCrib);
   button('Send to crib',run('submitCrib'),s.selectedForCrib.length===2);
  }else if(p==='scoring'){
   showHand(h);label(s.lastScoreBreakdown);
   button(s.scoringStep==='done'?'Next deal':'Count points',run(s.scoringStep==='done'?'newRound':'continueScoring'));
  }else{
   showHand(h,i=>run('playPegCard',i)(),[],e.getHumanPeggableCards(s));
   if(e.humanMustGo(s))button('Go',run('sayGo'));
  }
  return;
 }
 if(s.currentTrick.length)spread(s.currentTrick.map(t=>t.card),'Lead · '+s.currentTrick[0].card.suit);
 else if(s.completedTricks?.length)spread(s.completedTricks.at(-1).map(t=>t.card),'Last trick');
 if(id==='hearts'){
  label('This deal · '+s.roundScores.join(' / '));
  if(p==='passing'){
   showHand(h,i=>run('togglePassCard',i)(),s.selectedCards);
   button('Pass '+s.passDirection,run('confirmPass'),s.selectedCards.length===3);
  }else showHand(h,i=>respond('playCard',i),[],e.getValidPlays(s));
 }else if(id==='bridge'){
  if(p==='bidding'){
   showHand(h);label(s.bids.map(b=>e.formatBid(b)).join(' · ')||'Opening auction');
   if(cp!==0)return auto(run('advanceBidding'),10);
   const bids=add(actions,'select','amount');bids.setAttribute('aria-label','Contract');
   for(let i=1;i<=7;i++)for(const strain of ['clubs','diamonds','hearts','spades','nt']){
    const last=s.bids.filter(b=>b.level>0).at(-1);
    if(!last||e.isHigherBid(i,strain,last.level,last.strain))add(bids,'option','',i+' '+e.strainName(strain)).value=i+' '+strain;
   }
   button('Bid',()=>{const [n,t]=bids.value.split(' ');run('makeBid',+n,t)()},!!bids.length);
   button('Pass',run('passBid'));
  }else{
   label(e.formatBid(s.contract)+' · Tricks '+s.tricksWon.join(' / '));
   if(s.dummyRevealed&&s.dummy!==cp)spread(s.hands[s.dummy],'Dummy');
   showHand(s.hands[cp],i=>respond('playCard',i,cp),[],e.getValidPlays(s,cp));
  }
 }else{
  if(p.startsWith('trump'))spread([s.flippedCard],'Turned suit · Kitty '+s.kitty.length);
  if(s.trumpSuit)label('Trump · '+s.trumpSuit+' · Tricks '+s.tricksTaken.join(' / '));
  if(cp!==0){
   showHand(h);auto(run(p==='playing'?'advanceAi':p==='dealerDiscard'?'aiDealerDiscard':'aiTrumpSelection'));
  }else if(p==='playing')showHand(h,i=>run('playCard',i)(),[],e.getPlayableCards(h,s.ledSuit,s.trumpSuit));
  else if(p==='dealerDiscard')showHand(h,i=>run('dealerDiscard',i)());
  else{
   showHand(h);
   if(p==='goAlonePrompt'){button('With partner',run('setGoingAlone',false));button('Go alone',run('setGoingAlone',true))}
   else{
    if(p==='trumpRound1')button('Order up',run('orderUp'));
    else SUITS.filter(t=>t!==s.flippedCard.suit).forEach(t=>button(suit(t)+' '+t,run('nameTrump',t)));
    button('Pass',run('pass'));
   }
  }
 }
}

// Some engines return the human play and computer response in one transition.
// Keep the played card visible during the shared thinking interval.
function respond(method,i,seat){
 const next=seat===undefined?e[method](state,i):e[method](state,seat,i);
 if(next===state)return;
 const cards=state.hands?.[seat??0]||state.playerHand;
 board.replaceChildren();actions.replaceChildren();hand.replaceChildren();
 spread([cards[i]],'Your play');showHand(cards.filter((_,j)=>j!==i));
 notice.textContent='Waiting for the table…';
 suggestion=null;auto(()=>change(next));table.update();
}

function meld(s,p,h){
 discardPile(s);
 if(id==='gin-rummy'){
  status('You '+s.playerScore+' · Opponent '+s.aiScore);
  label('Deadwood · '+e.getPlayerDeadwood(s));
  if(p==='scoring'){label(s.roundMessage);button('Next deal',run('newRound'));showHand(h)}
  else if(p==='drawing'){
   showHand(h);button('Draw stock',run('drawFromPile'));button('Take discard',run('drawFromDiscard'),!!s.discardPile.length);
  }else{
   showHand(h,i=>respond('discard',i));
   if(e.canKnock(s))button('Knock',run('knock'));
  }
  return;
 }
 const canasta=id==='canasta';
 const groups=canasta?s.teamMelds:s.melds;
 const line=row();
 groups.forEach((m,i)=>{
  const text=m.cards.map(c=>c.rank?rank(c.rank)+suit(c.suit):'★').join(' ');
  const act=canasta?run('meldCards',picked,i):run('layOff',picked[0],i);
  button(text,act,p==='meld'&&picked.length>0&&(canasta?m.team===0:picked.length===1),line);
 });
 if(s.currentPlayer!==0){showHand(h);auto(run('aiTurn'),h.length);return}
 if(p==='draw'){
  showHand(h,canasta?toggle:null);button('Draw stock',run('drawFromStock'));
  button(canasta?'Take pile':'Take discard',canasta?run('pickupDiscardPile',picked):run('drawFromDiscard'),!!s.discardPile.length);
 }else{
  showHand(h,toggle);
  button('Meld',canasta?run('meldCards',picked):()=>change(e.meldCards({...s,selectedCards:picked})),picked.length>=3);
  button('Discard',canasta?run('discard',picked[0]):()=>respond('discard',picked[0]),picked.length===1);
  if(canasta)button('Go out',run('goOut'));
 }
}

function quick(s,p,h,cp){
 if(id==='go-fish'){
  label('Pond · '+s.pond.length);deckStack(row(),'Pond',s.pond.length,p==='goFish'?run('goFish'):null);status('Books · '+s.books.map(b=>b.length).join(' / '));
  showHand(h,p==='playerTurn'?i=>run('askForRank',h[i].rank)():null);
  if(p==='goFish')button('Go fish',run('goFish'));
  if(p==='aiTurn')auto(run('aiTurn'));
 }else if(id==='crazy-eights'){
  discardPile(s);label('Active suit · '+suit(s.currentSuit)+' '+s.currentSuit);
  if(p==='choosingSuit'){
   showHand(h);for(const t of SUITS)button(suit(t)+' '+t,run('chooseSuit',t));
  }else{
   showHand(h,i=>h[i].rank===8?run('playCard',i)():respond('playCard',i),[],e.getHumanPlayableCards(s));
   button('Draw',run('drawCard'));
  }
 }else if(id==='cheat'){
  const last=s.lastPlay;
  if(p==='reveal'){
   spread(last.cards,s.challengeResult==='honest'?'Honest claim':'Bluff caught');button('Continue',run('resolveChallenge'));
  }else{
   deckStack(row(),'Claim pile',s.pile.length);
   if(p==='play'){
    notice.textContent='Claim '+rank(s.requiredRank)+' · '+(cp?'Seat '+(cp+1):'Your turn');
    if(cp)auto(run('aiPlayTurn'));
    else button('Claim '+rank(s.requiredRank),run('playCards',picked,s.requiredRank),picked.length>0&&picked.length<=4);
   }else{
    notice.textContent='Seat '+(last.player+1)+' claims '+last.claimedCount+' × '+rank(last.claimedRank);
    const who=s.hands.findIndex((_,i)=>i!==last.player&&!s.passedPlayers.includes(i));
    if(who===0){button('Challenge',run('callBS',0));button('Pass',run('passChallenge',0))}
    else if(who>0)auto(run('aiDecideChallenge',who));
   }
  }
  showHand(h,p==='play'&&!cp?toggle:null);
 }else if(id==='spoons'){
  label(s.spoonsRemaining+' spoons left');deckStack(row(),'Draw pile',s.drawPile.length);status('Letters · '+s.players.map(a=>a.letters||'—').join(' / '));
  showHand(h,!cp&&p==='discarding'?i=>run('discardCard',i)():null);
  if(p==='spoonGrab'){
   if(!s.players[0].grabbedSpoon&&!s.players[0].eliminated)button('Grab a spoon',run('grabSpoon',0));
   const i=e.getAiGrabDelays(s)[0]?.playerIndex;
   if(i>0)auto(run('grabSpoon',i),1);
  }else if(cp)auto(p==='drawing'?run('drawCard'):run('discardCard',e.aiDiscard(s.players[cp].hand)));
  else if(p==='drawing')button('Draw',run('drawCard'));
 }else if(id==='speed'){
  const line=row(),moves=e.getPlayerMoves(s);
  deckStack(line,'Your draw pile',s.playerDrawPile.length);
  s.centerPiles.forEach((pile,j)=>{
   const move=moves.find(m=>m.handIndex===picked[0]&&m.pileIndex===j);
   card(line,p==='ready'?null:pile.at(-1),move?run('playCard',move.handIndex,j):null,!!move);
  });
  deckStack(line,'Opponent draw pile',s.aiDrawPile.length);
  label('Your stock · Replacements '+s.replacementPiles.map(a=>a.length).join(' / ')+' · Rival stock');
  showHand(h,p==='playing'?i=>{picked=[i];render()}:null,picked,moves.map(m=>m.handIndex));
  if(p==='ready')button('Flip',run('flipStartingCards'));
  else if(p==='stalled'||e.checkStalled(s))button('Flip replacements',run('flipCenterCards'));
  else {const m=e.getAiMove(s);if(m)auto(run('aiPlayCard',m.handIndex,m.pileIndex),1)}
 }else{
  const select=p==='choose_selector';
  shalasTable(s);
  showHand(h,select?i=>run('chooseSelectorTarget',{type:'hand',index:i})():p==='playing'?toggle:null);
  if(p==='choose_wild')for(const r of e.WILD_CHOICES)button(rank(r),run('chooseWildValue',r));
  else if(!select){
   if(s.drawStack.length)button('Draw',run('drawOneCard'));
   if(h.length)button('Play',run('playFromHand',picked),!!picked.length);
   if(!e.hasValidPlay(s))button('Pick up',run('cantPlay'));
  }
 }
}
function countedDiscard(parent,cards){
 const top=card(parent,cards.at(-1));
 const badge=add(top,'span','discard-count',cards.length);
 badge.setAttribute('aria-label',cards.length+' in discard');
 return top;
}

function shalasTable(s){
 const selecting=s.phase==='choose_selector';
 const rows=add(board,'div','shalas-rows');
 for(const [i,{type,name,piles,active}] of shalasRows(s).entries()){
  const strip=add(rows,'div','shalas-row');
  strip.dataset.source=type;
  strip.classList.toggle('playable',active);
  strip.setAttribute('role','group');
  strip.setAttribute('aria-label','Row '+(4-i)+' · '+name);
  const caption=add(strip,'div','row-name','Row '+(4-i));
  add(caption,'strong','',name);
  const slots=add(strip,'div','row-slots');
  for(const [j,{cards,source}] of piles.entries()){
   const stack=add(slots,'div','table-pack');
   if(!cards.length){stack.classList.add('vacant');continue}
   const play=selecting?run('chooseSelectorTarget',source):
    type==='pairRow'?run('playFromPairRow',j,source.card):
    type==='stackRow'?run('playFromStackRow',j):run('playFromSecondRow',j);
   cards.forEach((c,n)=>{
    const exposed=n===cards.length-1;
    const el=card(stack,c.faceUp?c:null,active&&exposed?play:null);
    el.style.setProperty('--layer',n);
    if(!exposed)el.setAttribute('aria-hidden','true');
    else {
     el.setAttribute('aria-label',name+' '+(j+1)+' · '+el.getAttribute('aria-label')+' · '+cards.length+' left');
     if(!c.faceUp)add(el,'span','pack-count',cards.length);
     if(active&&(!c.faceUp||selecting||e.canPlay(c,s)))el.dataset.suggest='true';
    }
   });
  }
 }
 const side=add(board,'div','shalas-bank');
 const stock=add(side,'div','bank-item');
 add(stock,'span','','Draw');
 deckStack(stock,'Draw',s.drawStack.length,s.phase==='playing'?run('drawOneCard'):null);
 const waste=add(side,'div','bank-item');
 add(waste,'span','','Discard');
 if(s.discardPile.length)countedDiscard(waste,s.discardPile);
 else add(waste,'div','vacant');
 add(waste,'strong','',s.aceOnTop?'No K':s.effectiveRank?rank(s.effectiveRank)+'+':'Any');
 const source=e.getActiveSource(s);
 const turn=selecting?'Select any pile or hand card':s.phase==='choose_wild'?'Choose a rank':
  ({hand:'Your hand',pairRow:'Row 4 · Pairs',stackRow:'Row 3 · Blind',secondRow:'Row 2 · Singles'})[source];
 status((turn||'Table cleared')+' · '+s.burned.length+' burned');
 if(!selecting&&s.phase==='playing'&&source==='hand')hand.classList.add('playable');
 else hand.classList.remove('playable');
}

function memory(s){
 const grid=add(board,'div','memory');
 const {rows,cols}=e.getGridDimensions(difficulty.value);
 grid.style.setProperty('--cols',cols);
 grid.style.setProperty('--rows',rows);
 const open=s.cards.filter(c=>c.flipped&&!c.matched);
 const done=e.checkGameComplete(s.cards),level=difficulty.value;
 if(done){
  elapsed=memoryStatus();started=0;
  best[level]=Math.min(best[level]??Infinity,s.moves);
 }
 saveMemory();
 notice.textContent=(done?'All pairs found!':'Find two matching symbols')+(best[level]?' · Best '+best[level]:'');
 if(e.checkGameComplete(s.cards))button('Play again',start);
 s.cards.forEach((c,i)=>{
  const visible=c.flipped||c.matched;
  const el=button(visible?c.symbol:'',()=>{
   if(!started)started=Date.now();
   seenFaces.set(i,c.symbol);
   const cards=e.flipCard(s.cards,i);
   if(open.length&&e.checkMatch(open[0],c))cards.forEach(x=>{if(x.symbol===c.symbol)x.matched=true});
   change({cards,moves:s.moves+open.length});
  },!visible&&open.length<2,grid);
  el.className=visible?'face':'card-back';el.setAttribute('aria-label',visible?c.symbol:'Turn card '+(i+1));
 });
 if(open.length===2){
  const snapshot=s;
  setTimeout(()=>{if(state===snapshot)change({...s,cards:s.cards.map(c=>({...c,flipped:c.matched}))})},1050);
 }
}
function patience(s){
 const free=id==='freecell';
 const stacks=add(board,'div','stacks');stacks.style.setProperty('--cols',s.tableau.length);
 const line=add(stacks,'div','upper'),cols=add(stacks,'div','columns');
 const top=(a)=>a.at(-1);
 function move(src,type,j){
  const [from,i,index,c]=src;
  if(free){
   if(from==='freecell')return type==='cell'?null:e.moveFromFreecell(s,i,type,j);
   if(type==='cell')return index===s.tableau[i].length-1&&!s.freecells[j]?e.moveToFreecell(s,i):null;
   if(type==='foundation')return index===s.tableau[i].length-1&&e.canMoveToFoundation(c,s.foundations[j])?e.moveTableauToFoundation(s,i):null;
   return i===j?null:e.moveTableauStack(s,i,index,j);
  }
  const n=from==='waste'?1:s.tableau[i].length-index;
  if(type==='foundation')return n===1&&e.canMoveToFoundation(c,s.foundations[j])?e.moveToFoundation(s,from,i,j):null;
  return (from==='waste'||i!==j)&&e.canMoveToTableau(c,s.tableau[j])?e.moveToTableau(s,from,i,j,n):null;
 }
 const sources=[],targets=[];
 function slot(parent,c,type,i,index=0){
  const src=c&&c.faceUp&&type!=='foundation'?[type==='cell'?'freecell':type,i,index,c]:null;
  const dest=type!=='waste'&&(type!=='tableau'||index===Math.max(0,s.tableau[i].length-1));
  const act=()=>{
   if(src&&lastTap?.card===c&&Date.now()-lastTap.time<420){
    lastTap=null;
    for(let j=0;j<4;j++){
     const next=move(src,'foundation',j);
     if(next&&next!==s)return change(next);
    }
   }
   lastTap=src?{card:c,time:Date.now()}:null;
   if(origin&&dest){const next=move(origin,type,i);if(next)return change(next)}
   origin=origin&&origin[3]===c?null:src;render();
  };
  const el=c?card(parent,c.faceUp?c:null,c.faceUp?act:null,origin?.[3]===c):button(type==='foundation'?'A':type==='cell'?'◇':'·',act,true,parent);
  if(!c)el.className='slot';
  if(src)sources.push([src,el]);
  if(dest)targets.push([type,i,el]);
 }
 if(free)s.freecells.forEach((c,i)=>slot(line,c,'cell',i));
 else{
  const action=stockAction(s);
  const draw=s.stock.length?deckStack(line,'Stock',s.stock.length,run('drawFromStock')):button(s.waste.length?'↻':'',run('drawFromStock'),!!s.waste.length,line);
  draw.setAttribute('aria-label',action);
  draw.title=s.stock.length?action+' · '+s.stock.length+' remaining':action;
  if(!s.stock.length)draw.className='slot';
  slot(line,top(s.waste),'waste',0);
  if(s.waste.length)add(line.lastElementChild,'span','discard-count',s.waste.length);
  add(line,'div','gap');
 }
 s.foundations.forEach((a,i)=>slot(line,top(a),'foundation',i));
 s.tableau.forEach((a,i)=>{
  const col=add(cols,'div','column');
  if(!a.length)slot(col,null,'tableau',i);
  else a.forEach((c,j)=>slot(col,c,'tableau',i,j));
 });
 notice.textContent=e.checkWin(s)?'You won!':origin?'Choose a destination':'Choose a card or a run';
 if(origin)button('Cancel',()=>{origin=null;render()});
 targets.sort(([a],[b])=>['foundation','tableau','cell'].indexOf(a)-['foundation','tableau','cell'].indexOf(b));
 for(const [type,i,el] of targets)for(const [src,from] of sources){
  if(origin&&origin[3]!==src[3])continue;
  const next=move(src,type,i);
  if(type==='tableau'&&!s.tableau[i].length&&src[0]==='tableau'&&src[2]===0)continue;
  if(next&&next!==s&&!visited.has(pileKey(next))){
   suggestion={target:from,why:type==='foundation'?'Build up by suit from aces.':type==='cell'?'Park a card in a free cell to expose the one below.':'Build down in alternating colors or use a legal empty column.',title:'Move '+cardLabel(src[3])+' to '+(type==='tableau'?'column':type)+' '+(i+1),act:()=>change(next)};
   return;
  }
 }
 if(!free&&(s.stock.length||s.waste.length))suggestion={target:line.firstChild,why:s.stock.length?'Turn the stock to expose a new card.':'Turn the waste face down to restore the stock.',title:stockAction(s),act:run('drawFromStock')};
}

function suggest(s,p,h){
 const buttons=[...actions.querySelectorAll('button:enabled')];
 const matching=pattern=>buttons.find(b=>pattern.test(b.textContent));
 const cardAt=i=>hand.children[i];
 let target,why,title,act;
 if(id==='blackjack'){
  target=matching(/Decline|Bet 10$|Next hand/);
  if(p==='playerTurn'){
   const total=e.scoreHand(s.playerHands[s.activeHandIndex].cards).total;
   target=matching(total<17?/Hit/:/Stand/);
   why=total<17?'You have '+total+'. Hit draws one card to get closer to 21.':'Standing keeps your '+total+' and avoids going over 21.';
  }
 }else if(id==='video-poker'){
  target=matching(/Deal|Draw/);
  if(p==='dealt'){
   const index=h.findIndex((c,i)=>!s.held[i]&&h.some((other,j)=>j!==i&&c.rank===other.rank));
   if(index>=0){target=board.querySelectorAll('.piece')[index];title='Hold '+cardLabel(h[index]);why='This card belongs to a pair. Held cards survive the draw.'}
   else why='Draw replaces only the cards you have not held.';
  }
 }else if(id==='texas-holdem'){
  target=matching(/check/i)||matching(/call/i)||matching(/fold/i);
  why=target?.textContent==='check'?'No chips are due. Check to stay in the hand for free.':'Match the outstanding bet to continue, or fold to avoid committing more chips.';
 }else if(id==='memory'){
  const available=[...board.querySelectorAll('.memory button')].map((b,i)=>i).filter(i=>!s.cards[i].matched&&!s.cards[i].flipped);
  const open=s.cards.find(c=>c.flipped&&!c.matched);
  const pair=available.find(i=>seenFaces.has(i)&&(open?seenFaces.get(i)===open.symbol:available.some(j=>i!==j&&seenFaces.get(j)===seenFaces.get(i))));
  const index=pair??available.find(i=>!seenFaces.has(i))??available[0];
  target=board.querySelectorAll('.memory button')[index];
  title='Turn this card';
  why=pair!==undefined?'You’ve seen the matching symbol before. Two identical symbols stay face up.':'Reveal a new symbol to find its matching pair.';
 }else if(id==='shalas'){
  if(p==='playing'&&h.length){
   const i=h.findIndex(c=>e.canPlay(c,s));
   if(i>=0){target=cardAt(i);act=run('playFromHand',[i]);title='Play '+cardLabel(h[i]);why='This card meets the discard value or qualifies as a special card.'}
  }
  target??=matching(/Pick up/)||board.querySelector('[data-suggest]')||buttons[0];
  if(target?.dataset.suggest)why=p==='choose_selector'?'A seven lets you choose an exposed card from any row.':'After the hand, clear pairs, then blind stacks, then singles. A face-down play is a risk.';
 }else if(id==='speed'){
  const m=e.getPlayerMoves(s)[0];
  if(m){target=cardAt(m.handIndex);act=run('playCard',m.handIndex,m.pileIndex);title='Play on pile '+(m.pileIndex+1);why='The ranks are one apart. Aces also connect to kings.'}
 }else if(id==='cheat'&&p==='play'){
  const i=Math.max(0,h.findIndex(c=>c.rank===s.requiredRank));
  target=cardAt(i);title='Claim '+rank(s.requiredRank);act=run('playCards',[i],s.requiredRank);why=h[i].rank===s.requiredRank?'This card matches the required rank, so your claim is truthful.':'You can bluff the required rank. A successful challenge would give you the pile.';
 }else if(['rummy-500','canasta'].includes(id)&&p==='meld'){
  const i=picked.length===1?picked[0]:0;
  target=cardAt(i);title='Discard '+cardLabel(h[i]);why='You may end the turn by discarding one card.';
  act=id==='canasta'?run('discard',i):()=>respond('discard',i);
 }else if(id==='hearts'&&p==='passing'||id==='cribbage'&&p==='discard'){
  target=buttons[0]||hand.querySelector('button:not(.selected)');
  why=id==='hearts'?'Select three cards to pass before the first trick.':'Choose two cards for the dealer’s crib before pegging begins.';
 }else if(id==='bridge'&&p==='bidding'||id==='euchre'&&p.startsWith('trump')){
  target=matching(/Pass/);why='You can pass instead of committing to a contract or trump suit.';
 }else if(id==='crazy-eights'&&p==='playing'){
  target=hand.querySelector('button')||matching(/Draw/);
  why=target?.closest('.hand')?'This card matches the rank or suit, or is a wild eight.':'Draw when you cannot match the discard.';
 }
 target??=buttons[0]||hand.querySelector('button');
 if(!target)return;
 if(!why && id==='spoons')why=p==='drawing'?'Draw before passing one card.':p==='spoonGrab'?'Once a spoon is taken, anyone can grab one.':'Pass a card to return to four cards.';
 if(!why && id==='go-fish' && p==='goFish')why='Your opponent has no matching rank, so draw from the pond.';
 if(!why && id==='cribbage' && p==='scoring')why='Count the non-dealer’s hand, the dealer’s hand, then the crib.';
 if(!why && id==='cheat' && p==='challenge')why='Challenge if you suspect a bluff. If the claim was true, you must pick up the pile.';
 if(!why && id==='speed' && p==='stalled')why='Neither player has a move. Flip the replacement piles.';
 if(!why && id==='crazy-eights' && p==='choosingSuit')why='An eight lets you choose the next suit.';
 if(!why && id==='video-poker' && p==='betting')why='Deal five cards at the selected bet. You can then hold cards for the draw.';
 const cardName=target.getAttribute('aria-label');
 if(!why&&cardName&&s.currentTrick){
  const lead=s.currentTrick[0]?.card.suit;
  why=lead?'Follow the led suit if possible. This card is legal for the current trick.':'You lead the trick. This card is a legal opening lead.';
 }
 if(!why&&cardName&&id==='go-fish')why='Ask for a rank already in your hand to collect a book of four.';
 if(!why&&cardName&&id==='gin-rummy')why='After drawing, discard one card to bring your hand back to ten.';
 suggestion={target,title:title||(cardName?'Choose '+cardName:target.textContent),why:why||guide.split('. ').slice(0,2).join('. '),act:act||(()=>target.click())};
}
$('#restart').onclick=start;
if(id!=='memory'||!restoreMemory())start();
if(id==='memory'){
 const timer=window.setInterval(()=>{if(started)memoryStatus()},1000);
 window.addEventListener('pagehide',saveMemory);
 table.dialog.addEventListener('close',()=>{saveMemory();window.clearInterval(timer)});
}
table.open();
