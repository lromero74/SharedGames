/**
 * Canasta engine — pure logic, no React.
 *
 * 4 players: 2v2 partnership (Player 0 + Player 2 vs Player 1 + Player 3).
 * Double deck (108 cards) with jokers. Melds of same rank (no runs).
 * Canastas (7+) required to go out. First to 5000 wins.
 */
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export type Phase = 'draw' | 'meld' | 'discard' | 'roundOver' | 'gameOver';
export interface CanastaMeld {
    cards: Card[];
    rank: number;
    team: number;
    isCanasta: boolean;
    isNatural: boolean;
}
export interface CanastaState {
    hands: Card[][];
    teamMelds: CanastaMeld[];
    stock: Card[];
    discardPile: Card[];
    currentPlayer: number;
    phase: Phase;
    teamScores: number[];
    redThrees: Card[][];
    message: string;
    hasDrawn: boolean;
    selectedCards: number[];
    teamHasInitialMeld: boolean[];
    pileFrozen: boolean;
    meldError?: string;
}
export declare const WINNING_SCORE = 5000;
export declare const GOING_OUT_BONUS = 100;
export declare const NATURAL_CANASTA_BONUS = 500;
export declare const MIXED_CANASTA_BONUS = 300;
export declare const RED_3_BONUS = 100;
export declare const ALL_RED_3S_BONUS = 800;
export declare const PLAYER_NAMES: string[];
export declare const TEAM_NAMES: string[];
export declare function isWild(card: Card): boolean;
export declare function isRed3(card: Card): boolean;
export declare function isBlack3(card: Card): boolean;
export declare function cardPoints(card: Card): number;
export declare function getInitialMeldReq(teamScore: number): number;
export declare function nextPlayer(current: number): number;
/** Extract the natural rank from a set of cards (ignoring wilds). */
export declare function naturalRank(cards: Card[]): number;
/** Count wild cards in a set. */
export declare function countWilds(cards: Card[]): number;
/** Count natural (non-wild, non-3) cards in a set. */
export declare function countNaturals(cards: Card[]): number;
/** Calculate total point value of a set of cards. */
export declare function totalPoints(cards: Card[]): number;
export declare function sortHand(hand: Card[]): Card[];
export declare function isValidNewMeld(cards: Card[]): boolean;
/** Check if adding cards to an existing meld would still be valid. */
export declare function isValidMeldAddition(meld: CanastaMeld, newCards: Card[]): boolean;
/** Update canasta status of a meld. */
export declare function updateMeldStatus(meld: CanastaMeld): CanastaMeld;
export declare function createCanastaGame(rng?: Rng): CanastaState;
export declare function drawFromStock(state: CanastaState): CanastaState;
export declare function pickupDiscardPile(state: CanastaState, meldCardIndices: number[]): CanastaState;
export declare function meldCards(state: CanastaState, cardIndices: number[], targetMeldIdx?: number): CanastaState;
export declare function discard(state: CanastaState, cardIndex: number): CanastaState;
export declare function goOut(state: CanastaState): CanastaState;
export declare function scoreRound(state: CanastaState): number[];
export declare function newRound(state: CanastaState, rng?: Rng): CanastaState;
export declare function aiTurn(state: CanastaState): CanastaState;
//# sourceMappingURL=engine.d.ts.map