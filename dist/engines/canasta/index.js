/**
 * canasta surface: game identity + function barrel. The separate VS
 * engine (CanastaVsEngine) already reuses the base meld/scoring helpers
 * and is a later full room-merge candidate (see PLAN.md) — no
 * turn-based multiplayer surface yet.
 */
export const gameId = 'canasta';
export const rulesVersion = 1;
export * from './engine.js';
//# sourceMappingURL=index.js.map