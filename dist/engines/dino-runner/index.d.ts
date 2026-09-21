/**
 * dino-runner surface: game identity + function barrel. No turn-based
 * multiplayer surface yet.
 *
 * Seam note: this engine already ships pluggable per-subsystem RNG
 * streams (setGameRng / setGameRngStreams / resetGameRng) designed for
 * multiplayer sync — reuse that API rather than adding a new seam.
 */
export declare const gameId = "dino-runner";
export declare const rulesVersion = 1;
export * from './engine.js';
//# sourceMappingURL=index.d.ts.map