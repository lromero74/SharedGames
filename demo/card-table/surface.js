// Table surface core: the host-agnostic engine underneath both Table Lab
// chrome (shell.js) and host embeds (via mountGame). No dialog, no topbar, no
// panels, no localStorage — the host owns visibility, atmosphere controls,
// and storage. Styling hooks only: data-table/data-light/data-aura,
// --intensity, .still, --card-scale.
//
// The outcome sink lives here exactly once: views translate terminal engine
// states into one canonical MatchResult per deal and hand it to finish().
// At-most-once per deal; unmounting/closing without finish() delivers NOTHING.
import { createPacer } from './pace.js';

const TABLES = ['emerald', 'midnight', 'oxblood'];
const LIGHTS = ['warm', 'cool', 'neutral'];
const AURAS = ['gold', 'violet', 'ice', 'off'];
const pick = (v, list, fallback) => (list.includes(v) ? v : fallback);
const num = (v, fallback) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

// Layout fragments are trusted application templates. Dynamic player text belongs in textContent.
export const felt = content => `<div class="table-rail"><div class="felt"><div class="felt-grain"></div><div class="table-line"></div><div class="table-brand" aria-hidden="true"><span>♠</span><strong>THE EMERALD CLUB</strong><small>SHAREDGAMES · EST. MMXXVI</small></div>${content}</div></div>`;

// Generic host outcome contract (host-agnostic: SaltaVidas, ZenithGrid, or any
// embedder). Engines already end in pure terminal states; views translate those
// into one canonical MatchResult per deal (gameId owned by the engine — pages
// can never spoof it) and hand it to finish(). The core guarantees
// at-most-once delivery per deal, notifies the host callback AND a DOM event
// (so even a cross-origin iframe embedder can observe results), and never
// invents host concepts (no credits, tokens, or rankings here).
// In room play every seat reports its own local view; hosts score whichever
// seats they care about.
export function createOutcomeSink(report) {
  let settled = false;
  return {
    get settled() { return settled; },
    reset() { settled = false; },
    finish(result) {
      if (settled) return false;
      settled = true;
      try { report?.(result); } catch {}
      return true;
    },
  };
}

// Pure outcome envelope (node-testable): the view hands over the engine's
// canonical MatchResult; the core adds only routing facts: its per-deal
// dealId and the delivery timestamp. Hosts receive gameId/rulesVersion/appId/
// seats/variantFlags from the engine plus dealId/finishedAt from the core.
export function envelopeMatchResult(matchResult, dealId) {
  return { ...matchResult, dealId, finishedAt: Date.now() };
}

function newDealId() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

// Stage markup for embeds. Table Lab chrome builds its own dialog around the
// same structure; both carry .sg-table so one scoped stylesheet serves both.
export function stageHTML(layout) {
  return `<div class="game-shell sg-table" data-table="${pick(layout.table, TABLES, 'emerald')}" data-light="${pick(layout.light, LIGHTS, 'warm')}" data-aura="${pick(layout.aura, AURAS, 'gold')}">
  <div class="stage">
   <div class="ambient" aria-hidden="true"></div>
${layout.body}
  </div>
  <footer class="game-footer">${layout.footer ?? ''}</footer>
 </div>`;
}

// layout: { body?, footer?, name?, nextAI?, isOpen?(), onGameOver?, appId? }
// - nextAI(): pacer hook for computer/autoplay moves.
// - isOpen(): visibility gate; when it returns false the pacer idles.
//   Table Lab chrome passes dialog/manual/hint state here.
// - dispatchRoot: element receiving the sharedgames:gameover event.
export function createTableCore(layout, dispatchRoot) {
  const pace = createPacer(() => {
    if (typeof layout.isOpen === 'function' && !layout.isOpen()) return null;
    return layout.nextAI?.();
  });

  let dealId = newDealId();
  const outcome = createOutcomeSink((matchResult) => {
    const detail = envelopeMatchResult(matchResult, dealId);
    try { layout.onGameOver?.(detail); } catch {}
    try { dispatchRoot.dispatchEvent(new CustomEvent('sharedgames:gameover', { detail })); } catch {}
  });
  function redeal() { outcome.reset(); dealId = newDealId(); }
  // newDeal() re-arms delivery whenever the view (re)deals without unmounting
  // (e.g. a Play-again button). Abandon rule: unmounting/closing without
  // finish() delivers NOTHING — the host scores an abandoned deal as no game.
  return {
    update() { pace.update(); },
    setSpeed(n) { pace.setSpeed(n); },
    newDeal() { redeal(); },
    finish(matchResult) { outcome.finish(matchResult); },
    get dealId() { return dealId; },
    // Host identity the view stamps into buildMatchResult (hosts pass their
    // own appId; the demo default keeps Table Lab results clearly labeled
    // as test-lab output, never host traffic).
    get appId() { return layout.appId || 'table-lab'; },
    dispose() { pace.cancel(); },
  };
}

// Chromeless mount for host embeds: stage markup + core, no dialog/chrome.
// dispose() cancels the pacer; the host removes the DOM.
export function mountSurface(root, layout) {
  root.innerHTML = stageHTML(layout);
  const shell = root.querySelector('.game-shell');
  shell.style.setProperty('--intensity', num(layout.intensity, 0.7));
  if (layout.still) shell.classList.add('still');
  if (layout.cardScale) shell.style.setProperty('--card-scale', num(layout.cardScale, 1));
  return { shell, ...createTableCore(layout, root) };
}
