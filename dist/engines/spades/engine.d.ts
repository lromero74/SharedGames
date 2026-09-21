/**
 * Spades engine — pure logic, no React.
 *
 * 4 players: 2v2 partnership (Human+North vs East+West).
 * Spades are always trump. Bidding + bag penalties.
 */
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export type Phase = 'bidding' | 'playing' | 'trickComplete' | 'roundOver' | 'gameOver';
export interface Play {
    player: number;
    card: Card;
}
export type BidType = 'regular' | 'blind';
export interface SpadesState {
    hands: Card[][];
    currentTrick: Play[];
    completedTricks: Play[][];
    bids: (number | null)[];
    bidTypes: BidType[];
    tricksTaken: number[];
    teamScores: [number, number];
    teamBags: [number, number];
    phase: Phase;
    currentPlayer: number;
    leadPlayer: number;
    spadesBroken: boolean;
    roundNumber: number;
    biddingPlayer: number;
    message: string;
    /** Active rule-variant flags (see VARIANTS registry). */
    variants: string[];
}
export declare const WINNING_SCORE = 500;
export declare const BAG_PENALTY_THRESHOLD = 10;
export declare const BAG_PENALTY = -100;
export declare const NIL_BONUS = 100;
export declare const BLIND_NIL_BONUS = 200;
export declare const PLAYER_NAMES: string[];
export declare const TEAM_NAMES: string[];
export interface CreateSpadesConfig {
    /**
     * Active rule-variant flags. Unknown flags are rejected. Defaults to
     * `['blindNil']`, preserving historical behavior (blind nil always
     * allowed); hosts that forbid it pass `[]`.
     */
    variantFlags?: string[];
}
export declare function createSpadesGame(rng?: Rng, config?: CreateSpadesConfig): SpadesState;
export declare function placeBid(state: SpadesState, bid: number, blindNil?: boolean): SpadesState;
export declare function playCard(state: SpadesState, cardIndex: number): SpadesState;
export declare function getValidPlays(state: SpadesState): number[];
export declare function nextRound(state: SpadesState, rng?: Rng): SpadesState;
//# sourceMappingURL=engine.d.ts.map