import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export type Phase = 'playerTurn' | 'aiTurn' | 'goFish' | 'gameOver';
export interface GoFishState {
    hands: Card[][];
    books: number[][];
    pond: Card[];
    phase: Phase;
    currentPlayer: number;
    message: string;
    lastAskedRank: number | null;
    drawnCard: Card | null;
    aiMemory: number[];
}
/** Create a new Go Fish game with 7 cards dealt to each player. */
export declare function createGoFishGame(rng?: Rng): GoFishState;
/**
 * Human asks the AI for a specific rank.
 * If AI has cards of that rank, they transfer and human gets another turn.
 * Otherwise, transition to goFish phase.
 */
export declare function askForRank(state: GoFishState, rank: number): GoFishState;
/**
 * Draw a card from the pond after a failed ask.
 * If drawn card matches the asked rank, player gets another turn.
 */
export declare function goFish(state: GoFishState): GoFishState;
/**
 * AI takes its turn: picks a rank, asks the human, handles the result.
 * Loops for consecutive turns (successful asks / lucky draws).
 */
export declare function aiTurn(state: GoFishState, rng?: Rng): GoFishState;
/**
 * Extract completed books (4 of a kind) from a hand.
 * Returns the remaining hand and list of newly completed book ranks.
 */
export declare function checkForBooks(hand: Card[]): {
    hand: Card[];
    newBooks: number[];
};
/** Get the ranks in the human player's hand that they can ask for. */
export declare function getAskableRanks(state: GoFishState): number[];
//# sourceMappingURL=engine.d.ts.map