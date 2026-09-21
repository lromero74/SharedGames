/**
 * blackjack surface: game identity + function barrel, including the
 * canonical multi-seat VS engine (`multiplayer.ts`, merged from the
 * ZenithGrid `blackjackVsEngine` — same behavior, proven by the
 * differential parity test in `parity/`).
 *
 * Multiplayer names are exported explicitly (not `export *`) because
 * both modules share helper names (`Hand`, `scoreHand`, …) and
 * star-exports would drop the clashing names from the barrel.
 */
export declare const gameId = "blackjack";
export declare const rulesVersion = 1;
export * from './engine.js';
export { createVsGame, vsPlaceBet, vsBothBetsPlaced, vsDeal, vsHit, vsStand, vsDoubleDown, vsSplit, vsDealerStep, vsDealerMustHit, vsResolvePayout, vsNewRound, vsIsGameOver, vsGetWinner, vsCanSplit, vsCanDoubleDown, type VsPlayer, type VsPhase, type VsBlackjackState, } from './multiplayer.js';
//# sourceMappingURL=index.d.ts.map