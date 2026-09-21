/**
 * War card game engine — pure logic, no side effects.
 *
 * Rules:
 * - 52-card deck split evenly (26 each)
 * - Each round: both flip top card, higher rank wins both
 * - Tie → War: 3 face-down + 1 face-up each, highest face-up wins all
 * - If a player can't complete a war (< 4 cards), they lose
 * - Game over when one player has 0 cards or after maxRounds
 * - Ace high (rank 1 compares as 14)
 */
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export type Phase = 'ready' | 'compare' | 'war' | 'gameOver';
export interface WarState {
    playerDeck: Card[];
    aiDeck: Card[];
    playerCard: Card | null;
    aiCard: Card | null;
    warPile: Card[];
    phase: Phase;
    message: string;
    round: number;
    maxRounds: number;
    playerScore: number;
    aiScore: number;
}
/** Ace (rank 1) = 14 for comparison, otherwise rank value. */
export declare function getCompareValue(card: Card): number;
/** Create a new War game: shuffle deck, split evenly. */
export declare function createWarGame(rng?: Rng): WarState;
/** Both players flip their top card. */
export declare function flipCards(state: WarState): WarState;
/** Compare the two flipped cards. Winner takes both (or start war on tie). */
export declare function resolveCompare(state: WarState): WarState;
/** Resolve a war: 3 face-down + 1 face-up each. Handles nested wars on ties. */
export declare function resolveWar(state: WarState): WarState;
//# sourceMappingURL=engine.d.ts.map