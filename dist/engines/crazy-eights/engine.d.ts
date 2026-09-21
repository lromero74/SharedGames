/**
 * Crazy Eights engine — pure logic, no React.
 *
 * 2-4 players (1 human + AI opponents). First to empty hand wins.
 * 8s are wild — player picks a new suit.
 */
import { type Card, type Suit } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export type Phase = 'playing' | 'choosingSuit' | 'roundOver' | 'gameOver';
export interface CrazyEightsState {
    hands: Card[][];
    drawPile: Card[];
    discardPile: Card[];
    currentPlayer: number;
    currentSuit: Suit;
    phase: Phase;
    playerCount: number;
    scores: number[];
    message: string;
    targetScore: number;
}
export declare const TARGET_SCORE = 200;
export declare function createCrazyEightsGame(playerCount?: number, rng?: Rng): CrazyEightsState;
export declare function canPlayCard(card: Card, state: CrazyEightsState): boolean;
export declare function playCard(state: CrazyEightsState, cardIndex: number, rng?: Rng): CrazyEightsState;
export declare function chooseSuit(state: CrazyEightsState, suit: Suit, rng?: Rng): CrazyEightsState;
export declare function drawCard(state: CrazyEightsState, rng?: Rng): CrazyEightsState;
export declare function newRound(state: CrazyEightsState, rng?: Rng): CrazyEightsState;
export declare function getHumanPlayableCards(state: CrazyEightsState): number[];
//# sourceMappingURL=engine.d.ts.map