import { describe, test, expect } from 'vitest';
import { createDeck, createDoubleDeck, createEuchreDeck, shuffleDeck, sortHand, getCardColor, getRankDisplay, getSuitSymbol, } from './cards.js';
import { mulberry32 } from '../protocol/rng.js';
function card(rank, suit) {
    return { rank, suit, faceUp: true };
}
describe('sortHand', () => {
    test('sorts by suit then rank, ace low by default', () => {
        const hand = [card(13, 'spades'), card(1, 'hearts'), card(5, 'clubs'), card(10, 'diamonds')];
        expect(sortHand(hand).map(c => [c.suit, c.rank])).toEqual([
            ['clubs', 5],
            ['diamonds', 10],
            ['hearts', 1],
            ['spades', 13],
        ]);
    });
    test('aceHigh puts aces above kings', () => {
        const hand = [card(1, 'spades'), card(13, 'spades'), card(2, 'spades')];
        expect(sortHand(hand, true).map(c => c.rank)).toEqual([2, 13, 1]);
        expect(sortHand(hand).map(c => c.rank)).toEqual([1, 2, 13]);
    });
    test('does not mutate the input', () => {
        const hand = [card(13, 'spades'), card(2, 'clubs')];
        sortHand(hand, true);
        expect(hand.map(c => c.rank)).toEqual([13, 2]);
    });
});
describe('shuffleDeck', () => {
    test('is deterministic given a seeded rng', () => {
        const deck = createDeck();
        const a = shuffleDeck(deck, mulberry32(7));
        const b = shuffleDeck(deck, mulberry32(7));
        expect(a).toEqual(b);
        expect(a).not.toEqual(deck);
    });
    test('preserves all 52 cards and does not mutate the input', () => {
        const deck = createDeck();
        const shuffled = shuffleDeck(deck, mulberry32(1));
        expect(shuffled).toHaveLength(52);
        const key = (c) => `${c.suit}:${c.rank}`;
        expect(shuffled.map(key).sort()).toEqual(deck.map(key).sort());
        expect(deck[0]).toEqual({ suit: 'hearts', rank: 1, faceUp: false });
    });
});
describe('createDoubleDeck', () => {
    test('builds a 108-card double deck with 4 rank-0 jokers', () => {
        const deck = createDoubleDeck();
        expect(deck).toHaveLength(108);
        const jokers = deck.filter(c => c.rank === 0);
        expect(jokers).toHaveLength(4);
        for (const suit of ['hearts', 'diamonds', 'clubs', 'spades']) {
            for (let rank = 1; rank <= 13; rank++) {
                expect(deck.filter(c => c.suit === suit && c.rank === rank)).toHaveLength(2);
            }
        }
    });
});
describe('createEuchreDeck', () => {
    test('builds a 24-card deck, 9 through Ace per suit', () => {
        const deck = createEuchreDeck();
        expect(deck).toHaveLength(24);
        for (const suit of ['hearts', 'diamonds', 'clubs', 'spades']) {
            expect(deck.filter(c => c.suit === suit).map(c => c.rank).sort((a, b) => a - b))
                .toEqual([1, 9, 10, 11, 12, 13]);
        }
    });
});
describe('display helpers', () => {
    test('getCardColor splits red/black by suit', () => {
        expect(getCardColor({ suit: 'hearts', rank: 1, faceUp: true })).toBe('red');
        expect(getCardColor({ suit: 'diamonds', rank: 1, faceUp: true })).toBe('red');
        expect(getCardColor({ suit: 'clubs', rank: 1, faceUp: true })).toBe('black');
        expect(getCardColor({ suit: 'spades', rank: 1, faceUp: true })).toBe('black');
    });
    test('getRankDisplay names face cards and aces', () => {
        expect([1, 11, 12, 13].map(getRankDisplay)).toEqual(['A', 'J', 'Q', 'K']);
        expect(getRankDisplay(7)).toBe('7');
    });
    test('getSuitSymbol covers every suit', () => {
        expect(getSuitSymbol('hearts')).toBe('♥');
        expect(getSuitSymbol('diamonds')).toBe('♦');
        expect(getSuitSymbol('clubs')).toBe('♣');
        expect(getSuitSymbol('spades')).toBe('♠');
    });
});
//# sourceMappingURL=cards.test.js.map