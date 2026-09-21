/**
 * Cribbage engine — pure logic, no React.
 *
 * 2-player cribbage (1 human + 1 AI). First to 121 wins.
 */
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export type Phase = 'discard' | 'pegging' | 'scoring' | 'gameOver';
export interface PegCard {
    card: Card;
    player: number;
}
export interface CribbageState {
    hands: Card[][];
    originalHands: Card[][];
    crib: Card[];
    cutCard: Card | null;
    pegCards: PegCard[];
    pegTotal: number;
    currentPlayer: number;
    dealer: number;
    scores: number[];
    phase: Phase;
    message: string;
    selectedForCrib: number[];
    pegHistory: PegCard[];
    canPlay: boolean[];
    scoringStep: 'nonDealer' | 'dealer' | 'crib' | 'done';
    lastScoreBreakdown: string;
}
/** Peg/counting value: A=1, 2-10=face, J/Q/K=10. */
export declare function pegValue(card: Card): number;
/** Count all subsets of cards that sum to 15. Returns 2 points per combo. */
export declare function count15s(cards: Card[]): number;
/** Count all pairs of same rank. Returns 2 points per pair. */
export declare function countPairs(cards: Card[]): number;
/**
 * Count run points. Handles double/triple/quad runs correctly.
 *
 * Algorithm: sort by rank, group consecutive ranks, compute the product
 * of duplicate counts for each rank in the run, times the run length.
 */
export declare function countRuns(cards: Card[]): number;
/** Count flush points. */
export declare function countFlush(hand: Card[], cutCard: Card, isCrib: boolean): number;
/** Count nobs: Jack in hand matching cut card's suit = 1 point. */
export declare function countNobs(hand: Card[], cutCard: Card): number;
/** Score a hand (4 cards) with a cut card. Returns total and breakdown. */
export declare function scoreHand(hand: Card[], cutCard: Card, isCrib: boolean): {
    total: number;
    breakdown: string;
};
export declare function createCribbageGame(rng?: Rng): CribbageState;
export declare function toggleCribSelection(state: CribbageState, cardIndex: number): CribbageState;
export declare function submitCrib(state: CribbageState, rng?: Rng): CribbageState;
export declare function playPegCard(state: CribbageState, cardIndex: number): CribbageState;
export declare function sayGo(state: CribbageState): CribbageState;
export declare function continueScoring(state: CribbageState): CribbageState;
export declare function newRound(state: CribbageState): CribbageState;
/** Get indices of cards the human can play in pegging. */
export declare function getHumanPeggableCards(state: CribbageState): number[];
/** Check if human must say Go (has cards but none playable under 31). */
export declare function humanMustGo(state: CribbageState): boolean;
/** Check if a card was already played in pegging. */
export declare function isCardPlayed(state: CribbageState, player: number, cardIndex: number): boolean;
//# sourceMappingURL=engine.d.ts.map