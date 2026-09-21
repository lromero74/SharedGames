/**
 * Rummy 500 engine — pure logic, no React.
 *
 * 2-player (human vs AI). Draw, meld sets/runs, lay off on any meld, discard.
 * First to 500 cumulative points wins.
 */
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export type Phase = 'draw' | 'meld' | 'discard' | 'roundOver' | 'gameOver';
export interface Meld {
    cards: Card[];
    type: 'set' | 'run';
    /** Owner per card, parallel to `cards`: the player who melded or laid off each card. */
    byPlayer: number[];
}
export interface Rummy500State {
    hands: Card[][];
    melds: Meld[];
    stock: Card[];
    discardPile: Card[];
    currentPlayer: number;
    phase: Phase;
    scores: number[];
    message: string;
    selectedCards: number[];
    hasDrawn: boolean;
}
/** Card value: A=1, 2-10=face, J/Q/K=10. */
export declare function cardValue(card: Card): number;
/** 3+ cards of the same rank, different suits. */
export declare function isValidSet(cards: Card[]): boolean;
/** 3+ consecutive cards of the same suit. Ace can be low (A-2-3) or high (Q-K-A). */
export declare function isValidRun(cards: Card[]): boolean;
/** Check if cards form a valid meld (set or run). */
export declare function isValidMeld(cards: Card[]): {
    valid: boolean;
    type: 'set' | 'run';
};
/** Can a single card extend this meld? */
export declare function canLayOff(card: Card, meld: Meld): boolean;
export declare function createRummy500Game(rng?: Rng): Rummy500State;
export declare function drawFromStock(state: Rummy500State): Rummy500State;
export declare function drawFromDiscard(state: Rummy500State): Rummy500State;
export declare function toggleSelectCard(state: Rummy500State, cardIndex: number): Rummy500State;
export declare function meldCards(state: Rummy500State): Rummy500State;
export declare function layOff(state: Rummy500State, cardIndex: number, meldIndex: number): Rummy500State;
export declare function discard(state: Rummy500State, cardIndex: number): Rummy500State;
export declare function newRound(state: Rummy500State, rng?: Rng): Rummy500State;
//# sourceMappingURL=engine.d.ts.map