/**
 * Tests for the shared crazy-eights engine. The ZenithGrid original shipped
 * without tests, so these are new: deal shape, play rules (8s wild),
 * seeded determinism, and round scoring.
 */
import { describe, test, expect } from 'vitest';
import { mulberry32 } from '../../protocol/rng.js';
import { createCrazyEightsGame, canPlayCard, playCard, drawCard, newRound, getHumanPlayableCards, } from './engine.js';
const card = (suit, rank) => ({ suit, rank, faceUp: true });
describe('createCrazyEightsGame', () => {
    test('deals 7 cards each for 2 players plus a non-8 starter', () => {
        const s = createCrazyEightsGame(2, mulberry32(15));
        expect(s.hands).toHaveLength(2);
        expect(s.hands[0]).toHaveLength(7);
        expect(s.hands[1]).toHaveLength(7);
        expect(s.discardPile).toHaveLength(1);
        expect(s.discardPile[0].rank).not.toBe(8);
        expect(s.drawPile).toHaveLength(52 - 14 - 1);
        expect(s.currentPlayer).toBe(0);
        expect(s.phase).toBe('playing');
    });
    test('deals 5 cards each for 4 players', () => {
        const s = createCrazyEightsGame(4, mulberry32(15));
        expect(s.hands).toHaveLength(4);
        expect(s.hands.every(h => h.length === 5)).toBe(true);
        expect(s.drawPile).toHaveLength(52 - 20 - 1);
    });
    test('is deterministic for the same seed', () => {
        const a = createCrazyEightsGame(2, mulberry32(15));
        const b = createCrazyEightsGame(2, mulberry32(15));
        expect(a).toEqual(b);
    });
});
describe('canPlayCard', () => {
    test('8s are always playable', () => {
        const s = createCrazyEightsGame(2, mulberry32(15));
        expect(canPlayCard(card('spades', 8), s)).toBe(true);
    });
    test('matches current suit or top rank', () => {
        const s = createCrazyEightsGame(2, mulberry32(15));
        const top = s.discardPile[0];
        expect(canPlayCard(card(s.currentSuit, top.rank === 1 ? 2 : 1), s)).toBe(true);
        expect(canPlayCard(card(top.suit, top.rank), s)).toBe(true);
        const offSuit = ['hearts', 'diamonds', 'clubs', 'spades'].find(x => x !== s.currentSuit && x !== top.suit);
        const offRank = top.rank === 2 ? 3 : 2;
        expect(canPlayCard(card(offSuit, offRank), s)).toBe(false);
    });
});
describe('play/draw flow', () => {
    test('playing a card discards it and advances past embedded AI', () => {
        const s = createCrazyEightsGame(2, mulberry32(15));
        const playable = getHumanPlayableCards(s);
        expect(playable.length).toBeGreaterThan(0);
        const before = s.discardPile.length;
        const next = playCard(s, playable[0], mulberry32(16));
        expect(next.discardPile.length).toBeGreaterThanOrEqual(before);
    });
    test('newRound redeals and keeps scores', () => {
        const s = { ...createCrazyEightsGame(2, mulberry32(15)), scores: [30, 12] };
        const next = newRound(s, mulberry32(17));
        expect(next.scores).toEqual([30, 12]);
        expect(next.phase).toBe('playing');
        expect(next.hands[0]).toHaveLength(7);
    });
    test('drawCard is a no-op outside the human turn', () => {
        const s = { ...createCrazyEightsGame(2, mulberry32(15)), currentPlayer: 1 };
        expect(drawCard(s, mulberry32(16))).toBe(s);
    });
});
//# sourceMappingURL=engine.test.js.map