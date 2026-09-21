/**
 * Blackjack VS (multi-seat) engine — canonical merge of the ZenithGrid
 * `blackjackVsEngine` (2 humans + dealer on a shared shoe, host
 * authoritative) with the single-seat engine's helpers.
 *
 * Differences from the single-seat `engine.ts`, preserved deliberately:
 * - No insurance phase (the VS original has none).
 * - Bets are recorded per seat and the deal waits for every seat
 *   (`betsPlaced`), instead of dealing on a single `placeBet`.
 * - Chip settlement and the split bonus match the VS original exactly
 *   (see `vsResolvePayout`); a differential parity test in `parity/`
 *   holds both in lockstep.
 *
 * Randomness takes an optional threaded RNG (defaults to live
 * randomness, preserving existing call sites).
 */
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
import { scoreHand, type Hand, type Difficulty, SHOE_DECKS, BET_SIZES, STARTING_CHIPS } from './engine.js';
export { scoreHand, BET_SIZES, STARTING_CHIPS, SHOE_DECKS, type Hand, type Difficulty };
export interface VsPlayer {
    id: number;
    name: string;
    hands: Hand[];
    activeHandIndex: number;
    chips: number;
    currentBet: number;
    finished: boolean;
}
export type VsPhase = 'betting' | 'playerTurn' | 'dealerTurn' | 'payout';
export interface VsBlackjackState {
    shoe: Card[];
    players: VsPlayer[];
    dealerHand: Card[];
    dealerChips: number;
    activePlayerIndex: number;
    phase: VsPhase;
    difficulty: Difficulty;
    message: string;
    betsPlaced: boolean[];
    roundNumber: number;
}
export declare function createVsGame(difficulty: Difficulty, hostId: number, hostName: string, guestId: number, guestName: string, rng?: Rng): VsBlackjackState;
export declare function vsPlaceBet(state: VsBlackjackState, playerIndex: number, amount: number): VsBlackjackState;
export declare function vsBothBetsPlaced(state: VsBlackjackState): boolean;
export declare function vsDeal(state: VsBlackjackState, rng?: Rng): VsBlackjackState;
export declare function vsHit(state: VsBlackjackState): VsBlackjackState;
export declare function vsStand(state: VsBlackjackState): VsBlackjackState;
export declare function vsDoubleDown(state: VsBlackjackState): VsBlackjackState;
export declare function vsSplit(state: VsBlackjackState): VsBlackjackState;
export declare function vsDealerStep(state: VsBlackjackState): VsBlackjackState;
export declare function vsDealerMustHit(state: VsBlackjackState): boolean;
export declare function vsResolvePayout(state: VsBlackjackState): VsBlackjackState;
export declare function vsNewRound(state: VsBlackjackState): VsBlackjackState;
export declare function vsIsGameOver(state: VsBlackjackState): boolean;
export declare function vsGetWinner(state: VsBlackjackState): number | null;
export declare function vsCanSplit(state: VsBlackjackState): boolean;
export declare function vsCanDoubleDown(state: VsBlackjackState): boolean;
//# sourceMappingURL=multiplayer.d.ts.map