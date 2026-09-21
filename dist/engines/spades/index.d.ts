/**
 * Spades engine surface: uniform contract implementation over `engine.ts`.
 * Single-human-seat engine (seat 0 acts; AI seats advance embedded) —
 * the multiplayer multi-seat variant merges in Phase 3/5.
 */
import type { EngineSurface, MatchResult, SeatDecl } from '../../protocol/types.js';
import type { Rng } from '../../protocol/rng.js';
import { type CreateSpadesConfig, type SpadesState } from './engine.js';
import { type RoomSpadesAction, type RoomSpadesState } from './multiplayer.js';
export declare const gameId = "spades";
export declare const rulesVersion = 1;
export type SpadesAction = {
    type: 'bid';
    bid: number;
    blind?: boolean;
} | {
    type: 'play';
    cardIndex: number;
};
/** Seat reference for a spades seat index. */
export declare function seatRef(seat: number): string;
export declare function createGame(rng?: Rng, config?: CreateSpadesConfig): SpadesState;
export declare function legalActions(state: SpadesState, playerRef: string): SpadesAction[];
export declare function applyAction(state: SpadesState, action: SpadesAction, playerRef: string): SpadesState;
export declare function isGameOver(state: SpadesState): boolean;
export declare function buildMatchResult(state: SpadesState, appId: string, seats: SeatDecl[]): MatchResult;
export declare function sanitizeForGuest(state: SpadesState, playerRef: string): SpadesState;
export * from './engine.js';
export declare const spadesEngine: EngineSurface<SpadesState, SpadesAction>;
export declare const roomRulesVersion = 2;
export declare function roomLegalActions(state: RoomSpadesState, playerRef: string): RoomSpadesAction[];
export declare function applyRoomAction(state: RoomSpadesState, action: RoomSpadesAction, playerRef: string): RoomSpadesState;
export declare function isRoomGameOver(state: RoomSpadesState): boolean;
export declare function buildRoomMatchResult(state: RoomSpadesState, appId: string, seats: SeatDecl[]): MatchResult;
export declare function sanitizeRoomForGuest(state: RoomSpadesState, playerRef: string): RoomSpadesState;
export declare const spadesRoomEngine: EngineSurface<RoomSpadesState, RoomSpadesAction>;
export * from './multiplayer.js';
export * from './scoring.js';
//# sourceMappingURL=index.d.ts.map