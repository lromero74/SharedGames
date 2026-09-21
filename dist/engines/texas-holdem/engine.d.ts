/**
 * Texas Hold'em engine — pure logic, no React.
 *
 * 2-4 players (1 human + AI). Standard poker rules with blinds,
 * community cards, and best-5-from-7 hand evaluation.
 */
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export type Phase = 'preflop' | 'flop' | 'turn' | 'river' | 'showdown' | 'handOver' | 'gameOver';
export interface HandResult {
    rank: number;
    tiebreaker: number[];
    name: string;
    cards: Card[];
}
export interface TexasHoldemState {
    hands: Card[][];
    community: Card[];
    deck: Card[];
    pot: number;
    bets: number[];
    chips: number[];
    phase: Phase;
    currentPlayer: number;
    dealerIdx: number;
    smallBlind: number;
    bigBlind: number;
    foldedPlayers: boolean[];
    allInPlayers: boolean[];
    currentBet: number;
    message: string;
    lastAction: string;
    roundBets: number[];
    showdownResults: HandResult[] | null;
    actedThisRound: boolean[];
    sbIdx: number;
    bbIdx: number;
    blindLevel: number;
    raiseCount: number;
}
/** Evaluate the best 5-card hand from 5-7 cards. */
export declare function evaluateHand(cards: Card[]): HandResult;
export declare function createTexasHoldemGame(playerCount?: number): TexasHoldemState;
export declare function startHand(state: TexasHoldemState, rng?: Rng): TexasHoldemState;
export declare function fold(state: TexasHoldemState): TexasHoldemState;
export declare function check(state: TexasHoldemState): TexasHoldemState;
export declare function call(state: TexasHoldemState): TexasHoldemState;
export declare function raise(state: TexasHoldemState, amount: number): TexasHoldemState;
export declare function allIn(state: TexasHoldemState): TexasHoldemState;
export declare function advancePhase(state: TexasHoldemState): TexasHoldemState;
export declare function showdown(state: TexasHoldemState): TexasHoldemState;
export declare function getValidActions(state: TexasHoldemState): string[];
export declare function getMinRaise(state: TexasHoldemState): number;
export declare function aiAction(state: TexasHoldemState, rng?: Rng): TexasHoldemState;
export declare function nextHand(state: TexasHoldemState, rng?: Rng): TexasHoldemState;
/** Increase blinds to the given level. Capped at the last entry in the schedule. */
export declare function setBlinds(state: TexasHoldemState, level: number): TexasHoldemState;
//# sourceMappingURL=engine.d.ts.map