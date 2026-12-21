// Game-addressable mount for host embeds: mountGame(el, { gameId, ...opts })
// resolves a stable engine gameId straight to its polished table — no lobby,
// no fallback. Unknown ids throw; hosts map their own route slugs to engine
// gameIds on their side (HOST_CONTRACT §2).
//
// opts (besides gameId) flow into the view: surface/table/theme/lighting,
// appId, onGameOver, isOpen, initialState/onState (controlled resume),
// transport/seatRef/isGuest (room-play seam — per-game support varies).
// Returns the view handle ({ table, getState, open?, close?, dispose }).
// dispose() cancels the pacer and removes listeners (StrictMode-safe);
// the host removes the DOM.
import { mountSurface } from './surface.js';
import { tables } from './tables.js';

export async function mountGame(el, opts) {
  const { gameId, ...rest } = opts ?? {};
  const load = tables[gameId];
  if (!load) throw new Error(`sharedgames: unknown game '${gameId}' (no polished table; hosts map slugs to engine gameIds)`);
  const createTable = await load();
  return createTable(mountSurface, el, rest);
}
