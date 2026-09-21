/**
 * Canasta VS (multi-seat) engine — canonical merge of the ZenithGrid
 * `CanastaVsEngine` (2 humans + 2 AI partnership play, humans sharing
 * team 0) with the single-seat engine's helpers.
 *
 * Team mapping is THE reason this module exists separately from
 * `engine.ts`: the base engine pairs 0+2 vs 1+3 (`player % 2`) while VS
 * play needs humans (0+1) on one team. Rather than threading a team
 * mapping through the single-player turn flow, the VS turn flow lives
 * here and reuses every team-independent helper from the base engine
 * (meld validation, scoring primitives, sorting) — a single
 * implementation each, so the two modes cannot drift apart on rules.
 *
 * Randomness takes an optional threaded RNG (defaults to live
 * randomness, preserving existing call sites).
 */
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
import { type Phase } from './engine.js';
export interface CanastaVsMeld {
    cards: Card[];
    rank: number;
    team: number;
    isCanasta: boolean;
    isNatural: boolean;
}
export interface CanastaVsState {
    hands: Card[][];
    teamMelds: CanastaVsMeld[];
    stock: Card[];
    discardPile: Card[];
    currentPlayer: number;
    phase: Phase;
    teamScores: number[];
    redThrees: Card[][];
    message: string;
    hasDrawn: boolean;
    selectedCards: number[][];
    teamHasInitialMeld: boolean[];
    pileFrozen: boolean;
    roundNumber: number;
}
export declare const AI_DELAY = 800;
export declare const SEAT_NAMES: string[];
export declare const VS_TEAM_NAMES: string[];
export declare function vsTeamOf(player: number): number;
export declare function createVsCanastaGame(prevScores?: number[], rng?: Rng): CanastaVsState;
export declare function vsDrawFromStock(state: CanastaVsState): CanastaVsState;
export declare function vsPickupDiscardPile(state: CanastaVsState, player: number, meldCardIndices: number[]): CanastaVsState;
export declare function vsMeldCards(state: CanastaVsState, player: number, cardIndices: number[], targetMeldIdx?: number): CanastaVsState;
export declare function vsDiscard(state: CanastaVsState, player: number, cardIndex: number): CanastaVsState;
export declare function vsGoOut(state: CanastaVsState, player: number): CanastaVsState;
export declare function vsScoreRound(state: CanastaVsState): number[];
export declare function vsResolveRound(state: CanastaVsState, goingOutPlayer: number): CanastaVsState;
export declare function vsAiTurn(state: CanastaVsState): CanastaVsState;
export declare function vsAiAttemptMelds(state: CanastaVsState): CanastaVsState;
export declare function vsAiChooseDiscard(state: CanastaVsState): number;
//# sourceMappingURL=multiplayer.d.ts.map