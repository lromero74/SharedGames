import { manuals } from '../../dist/card-manuals.js';
import { createWarGame, flipCards, resolveCompare, resolveWar } from '../../dist/engines/war/engine.js';
import { mountTable, felt } from '../card-table/shell.js';
import { cardArt, cardLabel } from '../card-table/card-art.js';

const $ = selector => document.querySelector(selector);
let state = createWarGame();
let revealed = false, automatic=false;
const table = mountTable($('#table-root'), {
  name: 'War', meta: 'HIGH CARD WINS',
  manual: manuals.war,
  body: `<div class="arena">${felt('<div class="piles"><div id="left"></div><div id="right"></div></div>')}</div>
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
function showCard(selector, card) {
  const el = $(selector);
  el.className = 'card-surface' + (card ? '' : ' card-back');
  el.setAttribute('aria-label', card ? cardLabel(card) : 'Face down');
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
  $('#auto').setAttribute('aria-pressed',String(automatic));
  $('#auto').textContent=automatic?'Stop':'Auto';
  $('#counts').textContent = 'You · ' + state.playerDeck.length + ' cards     /     Opponent · ' + state.aiDeck.length + ' cards';
  $('#result').textContent = state.phase === 'compare' ? 'Opponent is turning a card…' : state.message;
  $('#flip').disabled = state.phase === 'compare';
  $('#flip').textContent = ({war:'Go to war',gameOver:'Play again'})[state.phase] || 'Flip card';
  table.update();
}
$('#flip').onclick = () => {
  revealed = false;
  state = state.phase === 'gameOver' ? createWarGame() : state.phase === 'war' ? resolveWar(state) : flipCards(state);
  showCard('#left', state.playerCard);
  showCard('#right', null);
  render();
};
$('#launch').onclick = table.open;
showCard('#left', null);
showCard('#right', null);
render();
table.open();
