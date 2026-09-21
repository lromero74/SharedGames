/**
 * twenty-forty-eight surface: game identity + function barrel. No engine-held state
 * and no turn-based multiplayer mode, so there is no `EngineSurface`
 * here — surfaces arrive with MP or results wiring, per game (see PLAN.md).
 */
export const gameId = 'twenty-forty-eight';
export const rulesVersion = 1;
export * from './engine.js';
//# sourceMappingURL=index.js.map