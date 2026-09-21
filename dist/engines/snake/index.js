/**
 * Snake surface: game identity + function barrel. Snake holds no engine
 * state (the app owns the loop) and has no turn-based multiplayer mode, so
 * there is no `EngineSurface` here — surfaces arrive with MP or results
 * wiring, per game (see PLAN.md).
 */
export const gameId = 'snake';
export const rulesVersion = 1;
export * from './engine.js';
//# sourceMappingURL=index.js.map