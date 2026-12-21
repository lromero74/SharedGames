import { deckStack } from '../card-table/rows.js';
import { manuals } from '../../dist/card-manuals.js';
import { buildMatchResult, createWarGame, flipCards, resolveCompare, resolveWar } from '../../dist/engines/war/index.js';
import { mountTable, felt } from '../card-table/shell.js';
import { cardArt, cardLabel } from '../card-table/card-art.js';

const $ = selector => document.querySelector(selector);
let state = createWarGame();
let revealed = false, automatic=false;
const table = mountTable($('#table-root'), {
  name: 'War', meta: 'HIGH CARD WINS',
  manual: manuals.war,
  body: `<div class="arena">${felt(`<div class="piles"><div class="war-seat"><strong>You</strong><div id="my-deck"></div><div id="left"></div></div>
    <div class="war-seat"><strong>Opponent</strong><div id="their-deck"></div><div id="right"></div></div>
    <span id="stake"></span></div>`)}</div>
    <div id="result" role="status"></div><button class="primary" id="flip">Flip card</button>`,
  footer: '<span id="counts"></span><button id="auto" aria-pressed="false">Auto</button>',
  hint(){
    if(!['ready','war'].includes(state.phase))return;
    return {key:state,target:$('#flip'),title:$('#flip').textContent,why:state.phase==='war'?'Matching ranks mean war. Turn three down and one up.':'Turn over the top card. The higher rank takes both.',act:()=>$('#flip').click()};
  },
  nextAI() {
    if(automatic&&['ready','war'].includes(state.phase))return {key:state,act:()=>$('#flip').click()};
    if (state.phase !== 'compare' || revealed) return;
    return {key:state, choices:1, act() {
      revealed = true;
      showCard('#right', state.aiCard);
      state = resolveCompare(state);
      render();
    }};
  }
});
function showCard(selector, card, pending=false) {
  const el = $(selector);
  el.className = 'war-play '+(card?'card-surface':pending?'card-back':'open-place');
  el.setAttribute('aria-label', card ? cardLabel(card) : pending?'Face down':'Awaiting play');
  el.innerHTML = card ? cardArt(card) : '';
}
$('#auto').onclick=()=>{automatic=!automatic;render()};
document.addEventListener('keydown',event=>{
 if(event.code==='Space'&&!event.repeat&&event.target===table.dialog&&table.dialog.open){
  event.preventDefault();$('#flip').click();
 }
});
function render() {
  if(state.phase==='gameOver')automatic=false;
  // Generic host outcome: terminal engine state → one MatchResult per deal
  // (at-most-once enforced by the shell). Abandoning the dialog reports nothing.
  if (state.phase==='gameOver') table.finish(buildMatchResult(state, table.appId, [{ref:'seat:0',kind:'human'},{ref:'seat:1',kind:'ai'}]));
  $('#auto').setAttribute('aria-pressed',String(automatic));
  $('#auto').textContent=automatic?'Stop':'Auto';
  const mayFlip=!automatic&&state.phase==='ready';
  for(const [id,name,deck] of [['#my-deck','Your deck',state.playerDeck],['#their-deck','Opponent deck',state.aiDeck]]){
    const holder=$(id);
    holder.replaceChildren();
    deckStack(holder,name,deck.length,id==='#my-deck'&&mayFlip?()=>$('#flip').click():null);
  }
  const stake=state.warPile.length+Number(!!state.playerCard)+Number(!!state.aiCard);
  $('#stake').textContent=stake?stake+' at stake':'';
  $('#counts').textContent='Round '+state.round+' / '+state.maxRounds;
  $('#result').textContent = state.phase === 'compare' ? 'Opponent is turning a card…' : state.message;
  $('#flip').disabled = state.phase === 'compare';
  $('#flip').textContent = ({war:'Go to war',gameOver:'Play again'})[state.phase] || 'Flip card';
  table.update();
}
$('#flip').onclick = () => {
  revealed = false;
  if (state.phase === 'gameOver') { state = createWarGame(); table.newDeal(); }
  else state = state.phase === 'war' ? resolveWar(state) : flipCards(state);
  showCard('#left', state.playerCard);
  showCard('#right', state.phase==='compare'?null:state.aiCard,state.phase==='compare');
  render();
};
$('#launch').onclick = table.open;
showCard('#left', null);
showCard('#right', null);
render();
table.open();
