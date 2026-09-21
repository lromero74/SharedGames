/**
 * Speed card game engine — pure logic, no side effects.
 *
 * Standard Speed rules:
 * - 52-card deck dealt as: 5-card hand + 15-card draw pile per player,
 *   2 replacement piles of 5 each, 2 center piles of 1 each
 * - Play a card if its rank is ±1 from center pile top (Ace wraps to King)
 * - After playing, auto-draw to refill hand to 5
 * - When neither player can play, flip from replacement piles onto center
 * - When replacement piles are empty and stalled, game is over
 * - First to empty hand + draw pile wins
 */
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export type Phase = 'ready' | 'playing' | 'stalled' | 'gameOver';
export type AiDifficulty = 'easy' | 'normal' | 'adept';
export interface SpeedState {
    playerHand: Card[];
    playerDrawPile: Card[];
    aiHand: Card[];
    aiDrawPile: Card[];
    centerPiles: [Card[], Card[]];
    replacementPiles: [Card[], Card[]];
    phase: Phase;
    message: string;
    difficulty: AiDifficulty;
}
/** Generate AI play delay using human cognitive model. */
export declare function generateAiPlayDelay(difficulty: AiDifficulty, rng?: Rng): number;
export interface Move {
    handIndex: number;
    pileIndex: number;
}
/** Check if a card can be played on a center pile's top card (rank ±1, ace wraps). */
export declare function isPlayable(card: Card, topCard: Card): boolean;
/** Get all valid moves for a given hand against center piles. */
export declare function getPlayableMoves(hand: Card[], centerPiles: [Card[], Card[]]): Move[];
/** Check if neither player has any playable moves. */
export declare function checkStalled(state: SpeedState): boolean;
/** Create a new Speed game with standard deal. */
export declare function createSpeedGame(difficulty?: AiDifficulty, rng?: Rng): SpeedState;
/** Flip the starting center cards and reveal hands — transitions from 'ready' to 'playing'. */
export declare function flipStartingCards(state: SpeedState): SpeedState;
/** Player plays a card from their hand onto a center pile. */
export declare function playCard(state: SpeedState, handIndex: number, pileIndex: number): SpeedState;
/** AI plays a card from its hand onto a center pile. */
export declare function aiPlayCard(state: SpeedState, handIndex: number, pileIndex: number): SpeedState;
/** Flip new center cards from replacement piles when stalled. */
export declare function flipCenterCards(state: SpeedState): SpeedState;
/** Get a random valid move for the AI, or null if none available. */
export declare function getAiMove(state: SpeedState, rng?: Rng): Move | null;
/** Get valid moves for the human player. */
export declare function getPlayerMoves(state: SpeedState): Move[];
//# sourceMappingURL=engine.d.ts.map