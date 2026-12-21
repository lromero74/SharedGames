import { installHints } from './hints.js';
import { installManual } from './manual.js';
import { createPacer } from './pace.js';
const settingsKey = 'sharedgames:table-lab:appearance';
const tableNames = {emerald:'THE EMERALD CLUB',midnight:'MIDNIGHT ROYALE',oxblood:'THE OXBLOOD LOUNGE'};


// Layout fragments are trusted application templates. Dynamic player text belongs in textContent.
export const felt = content => `<div class="table-rail"><div class="felt"><div class="felt-grain"></div><div class="table-line"></div><div class="table-brand" aria-hidden="true"><span>♠</span><strong>THE EMERALD CLUB</strong><small>SHAREDGAMES · EST. MMXXVI</small></div>${content}</div></div>`;

// Generic host outcome contract (host-agnostic: SaltaVidas, ZenithGrid, or any
// embedder). Engines already end in pure terminal states; pages translate those
// into one canonical MatchResult per deal (gameId owned by the engine — pages
// can never spoof it) and hand it to table.finish(). The shell guarantees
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

// Pure outcome envelope (node-testable): the page hands over the engine's
// canonical MatchResult; the shell adds only routing facts: its per-deal
// dealId and the delivery timestamp. Hosts receive gameId/rulesVersion/appId/
// seats/variantFlags from the engine plus dealId/finishedAt from the shell.
export function envelopeMatchResult(matchResult, dealId) {
  return { ...matchResult, dealId, finishedAt: Date.now() };
}

function newDealId() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

export function mountTable(root, layout) {
  root.innerHTML = `<dialog id="game" aria-labelledby="game-title">
 <div class="game-shell" data-table="emerald" data-light="warm" data-aura="gold">
  <dialog class="hint" aria-labelledby="hint-title" aria-describedby="hint-why"><div class="eyebrow">♠ &nbsp; HOW TO PLAY</div><h3 id="hint-title"></h3><p id="hint-why"></p><div><button data-dismiss autofocus>Dismiss</button> <button data-accept class="primary">Accept move</button></div></dialog>
  <dialog class="manual" aria-labelledby="manual-title">
    <header><h2 id="manual-title"></h2><button autofocus aria-label="Close instructions">✕</button></header>
    <article><p class="goal"></p></article>
  </dialog>
  <header class="topbar"><div class="game-id"><span class="logo">♠</span><div><span class="eyebrow">SHAREDGAMES / CARD ROOM</span><h1 id="game-title"><span data-name></span> <span class="live-dot"></span></h1></div></div><div class="top-meta">${layout.meta}</div><div class="toolbar"><button id="how-to" aria-label="How to play" title="How to play" aria-haspopup="dialog">?</button><button id="appearance" aria-label="Atmosphere" aria-expanded="false" aria-controls="appearance-panel">◈ <span>Atmosphere</span></button><button id="fullscreen" aria-label="Toggle browser full screen" title="Browser full screen">⛶</button><button id="close" aria-label="Return to Games" title="Return to Games">✕</button></div></header>
  <div class="stage">
   <div class="ambient" aria-hidden="true"></div>
   <aside id="appearance-panel" class="appearance-panel" hidden><div class="panel-head"><span class="eyebrow">MAKE IT YOUR TABLE</span><button id="dismiss-appearance" aria-label="Close atmosphere settings">✕</button></div><h2>Atmosphere</h2>
    <label class="check"><input type="checkbox" id="hints"> Hints after 10 seconds</label><label id="speed-setting">Computer speed
      <select id="ai-speed">
        <option value="1">1× · Normal</option>
        <option value="2">2× · Fast</option>
        <option value="4">4× · Very fast</option>
      </select>
    </label><label>Table<select id="table-theme"><option value="emerald">The Emerald Club</option><option value="midnight">Midnight Royale</option><option value="oxblood">Oxblood Lounge</option></select></label><label>Lighting<select id="light-theme"><option value="warm">Warm pendant</option><option value="cool">Moonlight</option><option value="neutral">Daylight studio</option></select></label><label>Aura<select id="aura-theme"><option value="gold">Champagne gold</option><option value="violet">Ultraviolet</option><option value="ice">Glacial blue</option><option value="off">Off</option></select></label><label>Card size <output id="zoom-value"></output><input id="zoom" type="range" min="75" max="135" step="5" value="100"></label><label>Light intensity <input id="intensity" type="range" min="0.2" max="1" step="0.05" value="0.7"></label><label class="check"><input id="motion" type="checkbox"> Still atmosphere</label><p>Conventional ivory cards, with red and black ink in every theme.</p></aside>
${layout.body}
  </div>
  <footer class="game-footer">${layout.footer}</footer>
 </div>
</dialog>
`;
  const $ = selector => root.querySelector(selector);
  const dialog = $('#game'), shell = $('.game-shell');
  $('[data-name]').textContent = layout.name;
  const pace = createPacer(() => dialog.open && !manual.open && !$('.hint').open ? layout.nextAI?.() : null);
  const manual = installManual(shell, layout, pace);
  const hints = installHints(shell,layout,pace);
  const speed = $('#ai-speed');
  const speedKey = 'sharedgames:ai-speed';
  $('#speed-setting').hidden = !layout.nextAI || layout.isGuest;
  try {
    const saved = localStorage.getItem(speedKey);
    if (['1','2','4'].includes(saved)) speed.value = saved;
  } catch {}
  pace.setSpeed(Number(speed.value));
  speed.onchange = () => {
    pace.setSpeed(Number(speed.value));
    try { localStorage.setItem(speedKey, speed.value); } catch {}
  };
  const zoom = $('#zoom');
  const key = 'sharedgames:zoom:' + layout.name;
  try { zoom.value = localStorage.getItem(key) ?? '100'; } catch {}
  function resizeCards() {
    shell.style.setProperty('--card-scale', Number(zoom.value) / 100);
    $('#zoom-value').textContent = zoom.value + '%';
  }
  zoom.oninput = () => {
    resizeCards();
    try { localStorage.setItem(key, zoom.value); } catch {}
  };
  resizeCards();
  let ownsFullscreen = false;
  $('#close').onclick = () => dialog.close();
  dialog.addEventListener('close', () => {
    if (ownsFullscreen && document.fullscreenElement === document.documentElement) document.exitFullscreen().catch(()=>{});
    if (manual.open) manual.close();
    pace.cancel();
    if (new URLSearchParams(location.search).has('lobby')) location.assign('../../');
    else layout.onClose?.();
  });
$('#fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else {await document.documentElement.requestFullscreen();ownsFullscreen=true;}}catch{$('#fullscreen').title='Browser full screen is unavailable. The table already fills this window.';}};
const panel=$('#appearance-panel');
function togglePanel(open){panel.hidden=!open;$('#appearance').setAttribute('aria-expanded',String(open));if(open)$('#table-theme').focus();else $('#appearance').focus();}
$('#appearance').onclick=()=>togglePanel(panel.hidden);$('#dismiss-appearance').onclick=()=>togglePanel(false);
dialog.addEventListener('cancel',e=>{if(!panel.hidden){e.preventDefault();togglePanel(false);}});
function applyAppearance(save=true){
  shell.dataset.table=$('#table-theme').value;shell.dataset.light=$('#light-theme').value;shell.dataset.aura=$('#aura-theme').value;
  shell.style.setProperty('--intensity',$('#intensity').value);shell.classList.toggle('still',$('#motion').checked);
  $('.table-brand strong').textContent=tableNames[shell.dataset.table];
  if(save)try{localStorage.setItem(settingsKey,JSON.stringify({table:shell.dataset.table,light:shell.dataset.light,aura:shell.dataset.aura,intensity:$('#intensity').value,still:$('#motion').checked}));}catch{}
}
try{const s=JSON.parse(localStorage.getItem(settingsKey)||'null');if(s){for(const [id,key]of [['table-theme','table'],['light-theme','light'],['aura-theme','aura']])if([...$(`#${id}`).options].some(o=>o.value===s[key]))$(`#${id}`).value=s[key];$('#intensity').value=s.intensity??'.7';$('#motion').checked=!!s.still;}}catch{}
applyAppearance(false);
for(const id of ['table-theme','light-theme','aura-theme','intensity','motion'])$(`#${id}`).addEventListener('input',()=>applyAppearance());

  let dealId = newDealId();
  const outcome = createOutcomeSink((matchResult) => {
    const detail = envelopeMatchResult(matchResult, dealId);
    try { layout.onGameOver?.(detail); } catch {}
    try { root.dispatchEvent(new CustomEvent('sharedgames:gameover', { detail })); } catch {}
  });
  function redeal() { outcome.reset(); dealId = newDealId(); }
  // newDeal() re-arms delivery whenever the page (re)deals without closing the
  // dialog (e.g. a Play-again button). open() also re-arms: a fresh viewing of
  // the table always starts a fresh deal from the host's perspective.
  // Abandon rule: closing the dialog without finish() delivers NOTHING — the
  // host scores an abandoned deal as no game, never as a loss.
  return { dialog, showHint(){hints(true)}, update() {pace.update();hints()},
    open() { redeal(); if (!dialog.open) dialog.showModal(); pace.update(); hints(); },
    close() { dialog.close(); },
    newDeal() { redeal(); },
    finish(matchResult) { outcome.finish(matchResult); },
    get dealId() { return dealId; },
    // Host identity the page stamps into buildMatchResult (hosts pass their
    // own appId in the layout; the demo default keeps Table Lab results
    // clearly labeled as test-lab output, never host traffic).
    get appId() { return layout.appId || 'table-lab'; } };
}
