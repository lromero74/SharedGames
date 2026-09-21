/**
 * Shared card helpers. Canonical home for deck/shuffle/sort logic used by
 * every card engine — ported from ZenithGrid's `cardUtils` (including the
 * 6-way `sortHand` unification), with randomness injected for
 * determinism.
 */
import type { Rng } from '../protocol/rng.js';
export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export declare const SUITS: Suit[];
export interface Card {
    suit: Suit;
    rank: number;
    faceUp: boolean;
}
/** Display suit order shared by hand sorting (clubs, diamonds, hearts, spades). */
export declare const SORT_SUIT_ORDER: Suit[];
/**
 * Sort a hand by suit then rank (returns a new array). Pass `aceHigh` for
 * games where aces rank above kings (spades, bridge); default ace-low
 * suits rummy-style games (rummy, gin).
 */
export declare function sortHand(hand: Card[], aceHigh?: boolean): Card[];
/**
 * Create a standard 52-card deck, all face-down. Suit order matches the
 * primary consumer's deck (hearts first) so seeded shuffles agree
 * trick-for-trick; order is irrelevant once shuffled.
 */
export declare function createDeck(): Card[];
/**
 * Create a 108-card double deck with 4 jokers (for Canasta).
 * Jokers use rank 0. Order is irrelevant once shuffled.
 */
export declare function createDoubleDeck(): Card[];
/**
 * Create a 24-card euchre deck (9 through Ace in each suit).
 * Order is irrelevant once shuffled.
 */
export declare function createEuchreDeck(): Card[];
/** Fisher-Yates shuffle (returns a new array). Deterministic given `rng`. */
export declare function shuffleDeck(deck: Card[], rng?: Rng): Card[];
export type Color = 'red' | 'black';
export declare const SUIT_SYMBOLS: Record<Suit, string>;
export declare function getCardColor(card: Card): Color;
export declare function getRankDisplay(rank: number): string;
export declare function getSuitSymbol(suit: Suit): string;
/** Create a multi-deck shoe (e.g. 6 decks for Blackjack). */
export declare function createShoe(deckCount: number, rng?: Rng): Card[];
//# sourceMappingURL=cards.d.ts.map