/**
 * Gin Rummy engine — pure logic, no React.
 *
 * 2-player (human vs AI). Draw, discard, form melds, knock or go gin.
 */
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export type Phase = 'drawing' | 'discarding' | 'knocked' | 'scoring' | 'gameOver';
export interface Meld {
    cards: Card[];
    type: 'set' | 'run';
}
export interface GinRummyState {
    playerHand: Card[];
    aiHand: Card[];
    drawPile: Card[];
    discardPile: Card[];
    phase: Phase;
    currentPlayer: 0 | 1;
    knocker: 0 | 1 | null;
    playerScore: number;
    aiScore: number;
    roundMessage: string;
    message: string;
    targetScore: number;
}
export declare const TARGET_SCORE = 100;
/** Find the best arrangement of melds that minimizes deadwood. */
export declare function findBestMelds(hand: Card[]): {
    melds: Meld[];
    deadwood: Card[];
    deadwoodTotal: number;
};
export declare function createGinRummyGame(rng?: Rng): GinRummyState;
export declare function drawFromPile(state: GinRummyState): GinRummyState;
export declare function drawFromDiscard(state: GinRummyState): GinRummyState;
export declare function discard(state: GinRummyState, cardIndex: number): GinRummyState;
export declare function knock(state: GinRummyState): GinRummyState;
export declare function getPlayerDeadwood(state: GinRummyState): number;
export declare function canKnock(state: GinRummyState): boolean;
export declare function newRound(state: GinRummyState, rng?: Rng): GinRummyState;
//# sourceMappingURL=engine.d.ts.map