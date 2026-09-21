/**
 * Memory card matching game engine — pure functions, immutable state.
 *
 * Handles deck creation, card flipping, match checking, and game
 * completion detection. Seams vs the ZenithGrid original: deck creation
 * takes a threaded `Rng` (the original drew global `Math.random`, with a
 * separate `createSeededDeck` duplicate for multiplayer sync — now one
 * core, with `createSeededDeck` kept as the explicit-rng alias the MP
 * component already imports). The emoji symbol set and grid configs are
 * canonical game constants; hosts may pass their own symbols.
 */
import { type Rng } from '../../protocol/rng.js';
export interface Card {
    id: number;
    symbol: string;
    flipped: boolean;
    matched: boolean;
    matchedBy?: number;
}
export type GridSize = 'easy' | 'medium' | 'hard';
export declare const SYMBOLS: string[];
/** Get grid dimensions and pair count for a difficulty level. */
export declare function getGridDimensions(size: GridSize): {
    rows: number;
    cols: number;
    pairs: number;
};
/** Create a shuffled deck of card pairs (live randomness by default). */
export declare function createDeck(pairCount: number, rng?: Rng): Card[];
/** Create a shuffled deck with an explicit rng (multiplayer sync). */
export declare function createSeededDeck(pairCount: number, rng: Rng): Card[];
/** Flip a card at the given index. Skips already-matched cards. Returns new array. */
export declare function flipCard(cards: Card[], index: number): Card[];
/** Check if two cards have the same symbol. */
export declare function checkMatch(card1: Card, card2: Card): boolean;
/** Check if all cards in the deck are matched. */
export declare function checkGameComplete(cards: Card[]): boolean;
/** Convert total flip count to move count (every 2 flips = 1 move). */
export declare function countMoves(flippedCount: number): number;
//# sourceMappingURL=engine.d.ts.map