/**
 * Tests for the shared blackjack engine. The ZenithGrid original shipped
 * without tests, so these are new: hand scoring, shoe/deal shape, bet
 * guards, and seeded determinism.
 */
import { describe, test, expect } from 'vitest';
import { mulberry32 } from '../../protocol/rng.js';
import { scoreHand, createBlackjackGame, placeBet, ensureShoe, SHOE_DECKS, STARTING_CHIPS, } from './engine.js';
const card = (suit, rank) => ({ suit, rank, faceUp: true });
describe('scoreHand', () => {
    test('blackjack is a 2-card 21', () => {
        const s = scoreHand([card('hearts', 1), card('spades', 13)]);
        expect(s).toEqual({ total: 21, isSoft: true, isBust: false, isBlackjack: true });
    });
    test('aces flex down to avoid bust (soft/hard)', () => {
        expect(scoreHand([card('hearts', 1), card('spades', 6)]).total).toBe(17);
        const hard = scoreHand([card('hearts', 1), card('spades', 6), card('clubs', 10)]);
        expect(hard).toEqual({ total: 17, isSoft: false, isBust: false, isBlackjack: false });
    });
    test('busts and 21+ card hands are not blackjack', () => {
        expect(scoreHand([card('hearts', 10), card('spades', 9), card('clubs', 5)]).isBust).toBe(true);
        const wide = scoreHand([card('hearts', 7), card('spades', 7), card('clubs', 7)]);
        expect(wide.total).toBe(21);
        expect(wide.isBlackjack).toBe(false);
    });
});
describe('createBlackjackGame', () => {
    test('starts a fresh 6-deck shoe with starting chips', () => {
        const s = createBlackjackGame('easy', 0, mulberry32(80));
        expect(s.shoe).toHaveLength(SHOE_DECKS * 52);
        expect(s.chips).toBe(STARTING_CHIPS);
        expect(s.phase).toBe('betting');
    });
    test('is deterministic for the same seed', () => {
        const a = createBlackjackGame('easy', 2, mulberry32(80));
        const b = createBlackjackGame('easy', 2, mulberry32(80));
        expect(a).toEqual(b);
    });
});
describe('placeBet', () => {
    test('rejects bets above the bankroll', () => {
        const s = createBlackjackGame('easy', 0, mulberry32(80));
        expect(placeBet(s, STARTING_CHIPS + 1, mulberry32(81))).toBe(s);
    });
    test('deals 2 cards to player and dealer (chips settle at payout)', () => {
        const s = placeBet(createBlackjackGame('easy', 0, mulberry32(80)), 10, mulberry32(81));
        expect(s.playerHands[0].cards).toHaveLength(2);
        expect(s.dealerHand).toHaveLength(2);
        expect(s.playerHands[0].bet).toBe(10);
        expect(s.chips).toBe(STARTING_CHIPS);
        expect(s.phase).not.toBe('betting');
    });
    test('seeds AI opponent bets deterministically', () => {
        const mk = () => placeBet(createBlackjackGame('easy', 2, mulberry32(80)), 10, mulberry32(81));
        expect(mk().aiPlayers.map(p => p.bet)).toEqual(mk().aiPlayers.map(p => p.bet));
    });
});
describe('ensureShoe', () => {
    test('rebuilds a fresh shoe below the threshold, copies otherwise', () => {
        const fresh = ensureShoe([], mulberry32(80));
        expect(fresh).toHaveLength(SHOE_DECKS * 52);
        const kept = createBlackjackGame('easy', 0, mulberry32(80)).shoe;
        expect(ensureShoe(kept, mulberry32(81))).toEqual(kept);
    });
});
//# sourceMappingURL=engine.test.js.map