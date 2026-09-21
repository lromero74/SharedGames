/**
 * Space-invaders engine surface. Single-player arcade game: no discrete
 * intents (movement is continuous input, not HostRoom actions), so
 * `legalActions` is always empty and `apply` is the identity.
 */
import type { EngineSurface, MatchResult, SeatDecl } from '../../protocol/types.js';
import type { Rng } from '../../protocol/rng.js';
import { type GameState } from './engine.js';
export declare const gameId = "space-invaders";
export declare const rulesVersion = 1;
export type InvadersAction = {
    type: 'noop';
};
export declare function createGame(rng?: Rng): GameState;
export declare function legalActions(_state: GameState, _playerRef: string): InvadersAction[];
export declare function applyAction(state: GameState, _action?: InvadersAction, _playerRef?: string): GameState;
export declare function isGameOver(state: GameState): boolean;
export declare function buildMatchResult(state: GameState, appId: string, seats: SeatDecl[]): MatchResult;
export declare function sanitizeForGuest(state: GameState, _playerRef?: string): GameState;
export * from './engine.js';
export * from './sprites.js';
export declare const invadersEngine: EngineSurface<GameState, InvadersAction>;
//# sourceMappingURL=index.d.ts.map