/**
 * Hangman surface: game identity + function barrel. Hangman holds no engine
 * state (the apps own word/guess/status in UI state) and has no multiplayer
 * mode, so there is no `EngineSurface` here — surfaces arrive with MP or
 * results wiring, per game (see PLAN.md).
 */
export const gameId = 'hangman';
export const rulesVersion = 1;
export * from './engine.js';
//# sourceMappingURL=index.js.map