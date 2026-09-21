/**
 * Blackjack engine — pure logic, no React.
 *
 * 6-deck shoe, standard Blackjack rules with split (one level).
 */
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export interface Hand {
    cards: Card[];
    bet: number;
    stood: boolean;
    doubled: boolean;
    result: string;
}
export type Phase = 'betting' | 'insurance' | 'playerTurn' | 'aiTurn' | 'dealerTurn' | 'payout';
export type Difficulty = 'easy' | 'hard';
export interface AiPlayer {
    cards: Card[];
    stood: boolean;
    result: string;
    chips: number;
    bet: number;
}
export interface BlackjackState {
    shoe: Card[];
    playerHands: Hand[];
    dealerHand: Card[];
    aiPlayers: AiPlayer[];
    aiChips: number[];
    numOpponents: number;
    activeHandIndex: number;
    activeAiIndex: number;
    chips: number;
    dealerChips: number;
    currentBet: number;
    phase: Phase;
    difficulty: Difficulty;
    message: string;
    insuranceBet: number;
    playerHasEvenMoney: boolean;
}
export interface HandScore {
    total: number;
    isSoft: boolean;
    isBust: boolean;
    isBlackjack: boolean;
}
export declare const SHOE_DECKS = 6;
export declare const RESHUFFLE_THRESHOLD = 0.25;
export declare const BET_SIZES: number[];
export declare const STARTING_CHIPS = 1000;
export declare function scoreHand(cards: Card[]): HandScore;
export declare function ensureShoe(shoe: Card[], rng?: Rng): Card[];
export declare function drawCard(shoe: Card[]): [Card, Card[]];
export declare function createBlackjackGame(difficulty?: Difficulty, numOpponents?: number, rng?: Rng): BlackjackState;
export declare function placeBet(state: BlackjackState, bet: number, rng?: Rng): BlackjackState;
/** Player takes even money (has blackjack, dealer shows Ace). Pays 1:1 immediately. */
export declare function takeEvenMoney(state: BlackjackState): BlackjackState;
/** Player takes insurance (half the original bet). */
export declare function takeInsurance(state: BlackjackState): BlackjackState;
/** Player declines insurance — dealer peeks (if Ace), then normal play. */
export declare function declineInsurance(state: BlackjackState): BlackjackState;
export declare function hit(state: BlackjackState): BlackjackState;
export declare function stand(state: BlackjackState): BlackjackState;
export declare function doubleDown(state: BlackjackState): BlackjackState;
export declare function split(state: BlackjackState): BlackjackState;
/** AI opponent takes one action (hit or stand). Called repeatedly by the component. */
export declare function aiStep(state: BlackjackState): BlackjackState;
/** Draw one card for the dealer. Returns updated state still in dealerTurn or advances to payout. */
export declare function dealerStep(state: BlackjackState): BlackjackState;
/** Check if dealer still needs to draw. */
export declare function dealerMustHit(state: BlackjackState): boolean;
export declare function canSplit(state: BlackjackState): boolean;
export declare function canDoubleDown(state: BlackjackState): boolean;
export declare function isGameOver(state: BlackjackState): boolean;
export declare function didPlayerWin(state: BlackjackState): boolean;
export declare function newRound(state: BlackjackState): BlackjackState;
//# sourceMappingURL=engine.d.ts.map