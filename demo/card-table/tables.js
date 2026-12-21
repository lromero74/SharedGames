// Game-addressable registry: stable engine gameId -> polished table view.
// Hosts map their own route slugs to these ids (see HOST_CONTRACT §2);
// the ids here ARE the engine gameIds, never display text.
export const tables = {
  war: () => import('../war/view.js').then((m) => m.createWarTable),
};
