/**
 * Shared card helpers. Canonical home for deck/shuffle/sort logic used by
 * every card engine — ported from ZenithGrid's `cardUtils` (including the
 * 6-way `sortHand` unification), with randomness injected for
 * determinism.
 */
import { defaultRng } from '../protocol/rng.js';
export const SUITS = ['hearts', 'diamonds', 'clubs', 'spades'];
/** Display suit order shared by hand sorting (clubs, diamonds, hearts, spades). */
export const SORT_SUIT_ORDER = ['clubs', 'diamonds', 'hearts', 'spades'];
/**
 * Sort a hand by suit then rank (returns a new array). Pass `aceHigh` for
 * games where aces rank above kings (spades, bridge); default ace-low
 * suits rummy-style games (rummy, gin).
 */
export function sortHand(hand, aceHigh = false) {
    return [...hand].sort((a, b) => {
        const si = SORT_SUIT_ORDER.indexOf(a.suit) - SORT_SUIT_ORDER.indexOf(b.suit);
        if (si !== 0)
            return si;
        const va = a.rank === 1 && aceHigh ? 14 : a.rank;
        const vb = b.rank === 1 && aceHigh ? 14 : b.rank;
        return va - vb;
    });
}
/**
 * Create a standard 52-card deck, all face-down. Suit order matches the
 * primary consumer's deck (hearts first) so seeded shuffles agree
 * trick-for-trick; order is irrelevant once shuffled.
 */
export function createDeck() {
    const deck = [];
    const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
    for (const suit of suits) {
        for (let rank = 1; rank <= 13; rank++) {
            deck.push({ suit, rank, faceUp: false });
        }
    }
    return deck;
}
/**
 * Create a 108-card double deck with 4 jokers (for Canasta).
 * Jokers use rank 0. Order is irrelevant once shuffled.
 */
export function createDoubleDeck() {
    const cards = [];
    for (let d = 0; d < 2; d++) {
        for (const suit of SUITS) {
            for (let rank = 1; rank <= 13; rank++) {
                cards.push({ suit, rank, faceUp: true });
            }
        }
    }
    // 4 jokers (rank 0)
    cards.push({ suit: 'spades', rank: 0, faceUp: true });
    cards.push({ suit: 'spades', rank: 0, faceUp: true });
    cards.push({ suit: 'hearts', rank: 0, faceUp: true });
    cards.push({ suit: 'hearts', rank: 0, faceUp: true });
    return cards;
}
/**
 * Create a 24-card euchre deck (9 through Ace in each suit).
 * Order is irrelevant once shuffled.
 */
export function createEuchreDeck() {
    const deck = [];
    for (const suit of SUITS) {
        for (const rank of [9, 10, 11, 12, 13, 1]) {
            deck.push({ suit, rank, faceUp: true });
        }
    }
    return deck;
}
/** Fisher-Yates shuffle (returns a new array). Deterministic given `rng`. */
export function shuffleDeck(deck, rng = defaultRng) {
    const shuffled = deck.map(c => ({ ...c }));
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}
export const SUIT_SYMBOLS = {
    hearts: '♥',
    diamonds: '♦',
    clubs: '♣',
    spades: '♠',
};
export function getCardColor(card) {
    return card.suit === 'hearts' || card.suit === 'diamonds' ? 'red' : 'black';
}
export function getRankDisplay(rank) {
    if (rank === 1)
        return 'A';
    if (rank === 11)
        return 'J';
    if (rank === 12)
        return 'Q';
    if (rank === 13)
        return 'K';
    return String(rank);
}
export function getSuitSymbol(suit) {
    return SUIT_SYMBOLS[suit];
}
/** Create a multi-deck shoe (e.g. 6 decks for Blackjack). */
export function createShoe(deckCount, rng = defaultRng) {
    const shoe = [];
    for (let d = 0; d < deckCount; d++) {
        shoe.push(...createDeck());
    }
    return shuffleDeck(shoe, rng);
}
//# sourceMappingURL=cards.js.map