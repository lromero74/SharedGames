// War polished table as a mount-agnostic view: the same code renders under
// Table Lab chrome (mountTable) and inside host embeds (mountSurface via
// mountGame). State is controlled: pass initialState in to resume, read
// getState() / onState() out to persist. Transport/seat options are accepted
// for the room-play seam; war is solo, so isGuest only gates reporting (a
// guest view never reports) and transport is otherwise unused.
import { deckStack } from '../card-table/rows.js';
import { manuals } from '../../dist/card-manuals.js';
import { buildMatchResult, createWarGame, flipCards, resolveCompare, resolveWar } from '../../dist/engines/war/index.js';
import { felt } from '../card-table/surface.js';
import { cardArt, cardLabel } from '../card-table/card-art.js';

export const warGameId = 'war';
export const warSeats = [{ ref: 'seat:0', kind: 'human' }, { ref: 'seat:1', kind: 'ai' }];

// mount: (root, layout) => table handle ({ update, setSpeed?, newDeal,
//   finish, dealId, appId, showHint?, open?, close?, dispose? }).
// opts: { initialState?, onState?, appId?, onGameOver?, isOpen?(),
//   table?, light?, aura?, intensity?, still?, cardScale?,
//   transport?, seatRef?, isGuest? }
// War layout CSS lives in view.css next to this module. Demo pages link it
// directly; bare embeds (hosts using mountGame without the demo page) get it
// injected once here.
function ensureWarCSS() {
  if (document.querySelector('link[data-sg-war]')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.dataset.sgWar = '';
  link.href = new URL('./view.css', import.meta.url).href;
  document.head.appendChild(link);
}
export function createWarTable(mount, el, opts = {}) {
  ensureWarCSS();
  const $ = (selector) => el.querySelector(selector);
  let state = opts.initialState ?? createWarGame();
  let revealed = false;
  let automatic = false;
  const emit = () => { try { opts.onState?.(state); } catch {} };

  function showCard(selector, card, pending = false) {
    const target = $(selector);
    // The selector hook is a class; preserve it — overwriting className
    // would orphan the slot so later renders can't find it.
    const hook = selector.startsWith('.') ? selector.slice(1) + ' ' : '';
    target.className = hook + 'war-play ' + (card ? 'card-surface' : pending ? 'card-back' : 'open-place');
    target.setAttribute('aria-label', card ? cardLabel(card) : pending ? 'Face down' : 'Awaiting play');
    target.innerHTML = card ? cardArt(card) : '';
  }

  const table = mount(el, {
    name: 'War',
    meta: 'HIGH CARD WINS',
    manual: manuals.war,
    table: opts.table, light: opts.light, aura: opts.aura,
    intensity: opts.intensity, still: opts.still, cardScale: opts.cardScale,
    appId: opts.appId, onGameOver: opts.onGameOver, isOpen: opts.isOpen,
    body: `<div class="arena">${felt(`<div class="piles"><div class="war-seat"><strong>You</strong><div class="w-mydeck"></div><div class="w-left"></div></div>
    <div class="war-seat"><strong>Opponent</strong><div class="w-theirdeck"></div><div class="w-right"></div></div>
    <span class="w-stake"></span></div>`)}</div>
    <div class="w-result" role="status"></div><button class="primary w-flip">Flip card</button>`,
    footer: '<span class="w-counts"></span><button class="w-auto" aria-pressed="false">Auto</button>',
    hint() {
      if (!['ready', 'war'].includes(state.phase)) return;
      return { key: state, target: $('.w-flip'), title: $('.w-flip').textContent, why: state.phase === 'war' ? 'Matching ranks mean war. Turn three down and one up.' : 'Turn over the top card. The higher rank takes both.', act: () => $('.w-flip').click() };
    },
    nextAI() {
      if (automatic && ['ready', 'war'].includes(state.phase)) return { key: state, act: () => $('.w-flip').click() };
      if (state.phase !== 'compare' || revealed) return;
      return { key: state, choices: 1, act() {
        revealed = true;
        showCard('.w-right', state.aiCard);
        state = resolveCompare(state);
        emit();
        render();
      } };
    },
  });

  function render() {
    if (state.phase === 'gameOver') automatic = false;
    // Generic host outcome: terminal engine state → one MatchResult per deal
    // (at-most-once enforced by the core). Guests never report; abandoning
    // the view reports nothing.
    if (state.phase === 'gameOver' && !opts.isGuest) table.finish(buildMatchResult(state, table.appId, warSeats));
    $('.w-auto').setAttribute('aria-pressed', String(automatic));
    $('.w-auto').textContent = automatic ? 'Stop' : 'Auto';
    const mayFlip = !automatic && state.phase === 'ready';
    for (const [id, name, deck] of [['.w-mydeck', 'Your deck', state.playerDeck], ['.w-theirdeck', 'Opponent deck', state.aiDeck]]) {
      const holder = $(id);
      holder.replaceChildren();
      deckStack(holder, name, deck.length, id === '.w-mydeck' && mayFlip ? () => $('.w-flip').click() : null);
    }
    const stake = state.warPile.length + Number(!!state.playerCard) + Number(!!state.aiCard);
    $('.w-stake').textContent = stake ? stake + ' at stake' : '';
    $('.w-counts').textContent = 'Round ' + state.round + ' / ' + state.maxRounds;
    $('.w-result').textContent = state.phase === 'compare' ? 'Opponent is turning a card…' : state.message;
    $('.w-flip').disabled = state.phase === 'compare';
    $('.w-flip').textContent = ({ war: 'Go to war', gameOver: 'Play again' })[state.phase] || 'Flip card';
    table.update();
  }

  $('.w-flip').onclick = () => {
    revealed = false;
    if (state.phase === 'gameOver') { state = createWarGame(); table.newDeal(); }
    else state = state.phase === 'war' ? resolveWar(state) : flipCards(state);
    emit();
    showCard('.w-left', state.playerCard);
    showCard('.w-right', state.phase === 'compare' ? null : state.aiCard, state.phase === 'compare');
    render();
  };
  $('.w-auto').onclick = () => { automatic = !automatic; render(); };

  // Space shortcut: only when focus is inside the table but not on a button
  // (buttons already handle Space natively — no double-flip).
  const onKey = (event) => {
    if (event.code !== 'Space' || event.repeat) return;
    if (event.target.closest('button')) return;
    event.preventDefault();
    $('.w-flip').click();
  };
  el.addEventListener('keydown', onKey);

  showCard('.w-left', null);
  showCard('.w-right', null);
  render();
  emit();

  return {
    table,
    getState: () => state,
    open: () => table.open?.(),
    close: () => table.close?.(),
    dispose() {
      el.removeEventListener('keydown', onKey);
      table.dispose?.();
    },
  };
}
