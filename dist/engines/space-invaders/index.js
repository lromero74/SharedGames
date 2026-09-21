import { defaultRng } from '../../protocol/rng.js';
import { createInitialState, } from './engine.js';
export const gameId = 'space-invaders';
export const rulesVersion = 1;
export function createGame(rng = defaultRng) {
    return createInitialState(1, rng);
}
export function legalActions(_state, _playerRef) {
    return [];
}
export function applyAction(state, _action, _playerRef) {
    return state;
}
export function isGameOver(state) {
    return state.gameOver;
}
export function buildMatchResult(state, appId, seats) {
    return {
        gameId,
        rulesVersion,
        appId,
        seats: seats.map((s, i) => ({ ref: s.ref, kind: s.kind, placement: i === 0 ? 1 : 2, score: state.score })),
        variantFlags: [],
    };
}
export function sanitizeForGuest(state, _playerRef) {
    return state;
}
export * from './engine.js';
export * from './sprites.js';
export const invadersEngine = {
    gameId,
    rulesVersion,
    createGame,
    legalActions,
    isGameOver,
    buildMatchResult,
    sanitizeForGuest,
};
//# sourceMappingURL=index.js.map