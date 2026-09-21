/**
 * Tests for the shared video-poker engine. The ZenithGrid original shipped
 * without tests, so these are new: full pay-table evaluation coverage plus
 * deal/draw flow with a seeded rng. Hand fixtures use plain `{suit, rank}`
 * objects (the engine reads only those two fields).
 */
import { describe, test, expect } from 'vitest';
import { mulberry32 } from '../../protocol/rng.js';
import { createVideoPokerGame, deal, draw, evaluateHand, isGameOver, newHand, setBet, toggleHold, } from './engine.js';
const c = (suit, rank) => ({ suit, rank, faceUp: true });
describe('evaluateHand', () => {
    test('royal flush pays 800 at max bet, 250 otherwise', () => {
        const royal = [c('hearts', 1), c('hearts', 10), c('hearts', 11), c('hearts', 12), c('hearts', 13)];
        expect(evaluateHand(royal, 5)).toEqual({ name: 'Royal Flush', multiplier: 800 });
        expect(evaluateHand(royal, 1)).toEqual({ name: 'Royal Flush', multiplier: 250 });
    });
    test('straight flush', () => {
        const sf = [c('clubs', 5), c('clubs', 6), c('clubs', 7), c('clubs', 8), c('clubs', 9)];
        expect(evaluateHand(sf, 1)).toEqual({ name: 'Straight Flush', multiplier: 50 });
    });
    test('four of a kind', () => {
        const fk = [c('hearts', 7), c('diamonds', 7), c('clubs', 7), c('spades', 7), c('hearts', 2)];
        expect(evaluateHand(fk, 1)).toEqual({ name: 'Four of a Kind', multiplier: 25 });
    });
    test('full house', () => {
        const fh = [c('hearts', 7), c('diamonds', 7), c('clubs', 7), c('spades', 2), c('hearts', 2)];
        expect(evaluateHand(fh, 1)).toEqual({ name: 'Full House', multiplier: 9 });
    });
    test('flush', () => {
        const fl = [c('spades', 2), c('spades', 5), c('spades', 7), c('spades', 9), c('spades', 12)];
        expect(evaluateHand(fl, 1)).toEqual({ name: 'Flush', multiplier: 6 });
    });
    test('straight (including ace-high)', () => {
        expect(evaluateHand([c('hearts', 5), c('clubs', 6), c('hearts', 7), c('spades', 8), c('hearts', 9)], 1)).toEqual({
            name: 'Straight',
            multiplier: 4,
        });
        expect(evaluateHand([c('hearts', 1), c('clubs', 10), c('hearts', 11), c('spades', 12), c('hearts', 13)], 1)).toEqual({
            name: 'Straight',
            multiplier: 4,
        });
    });
    test('three of a kind', () => {
        const tk = [c('hearts', 7), c('diamonds', 7), c('clubs', 7), c('spades', 2), c('hearts', 3)];
        expect(evaluateHand(tk, 1)).toEqual({ name: 'Three of a Kind', multiplier: 3 });
    });
    test('two pair', () => {
        const tp = [c('hearts', 7), c('diamonds', 7), c('clubs', 2), c('spades', 2), c('hearts', 3)];
        expect(evaluateHand(tp, 1)).toEqual({ name: 'Two Pair', multiplier: 2 });
    });
    test('jacks or better (J/Q/K/A pairs pay, low pairs do not)', () => {
        const jj = [c('hearts', 11), c('diamonds', 11), c('clubs', 2), c('spades', 3), c('hearts', 5)];
        expect(evaluateHand(jj, 1)).toEqual({ name: 'Jacks or Better', multiplier: 1 });
        const aa = [c('hearts', 1), c('diamonds', 1), c('clubs', 2), c('spades', 3), c('hearts', 5)];
        expect(evaluateHand(aa, 1)).toEqual({ name: 'Jacks or Better', multiplier: 1 });
        const low = [c('hearts', 9), c('diamonds', 9), c('clubs', 2), c('spades', 3), c('hearts', 5)];
        expect(evaluateHand(low, 1)).toBeNull();
    });
    test('nothing returns null; non-5-card hands return null', () => {
        expect(evaluateHand([c('hearts', 2), c('diamonds', 5), c('clubs', 7), c('spades', 9), c('hearts', 12)], 1)).toBeNull();
        expect(evaluateHand([c('hearts', 2)], 1)).toBeNull();
    });
});
describe('deal/draw flow', () => {
    function dealt(seed = 21) {
        return deal({ ...createVideoPokerGame(), bet: 1 }, mulberry32(seed));
    }
    test('deal spends the bet and shows five face-up cards', () => {
        const s = dealt();
        expect(s.phase).toBe('dealt');
        expect(s.hand).toHaveLength(5);
        expect(s.hand.every(h => h.faceUp)).toBe(true);
        expect(s.credits).toBe(99);
        expect(s.deck).toHaveLength(47);
    });
    test('deal is deterministic for the same seed', () => {
        expect(dealt().hand).toEqual(dealt().hand);
    });
    test('draw replaces only unheld cards and settles credits', () => {
        const s = dealt();
        const held = toggleHold(toggleHold(s, 0), 1);
        const before = held.credits;
        const after = draw(held);
        expect(after.phase).toBe('result');
        expect(after.hand[0]).toEqual(held.hand[0]);
        expect(after.hand[1]).toEqual(held.hand[1]);
        const expected = after.lastResult ? after.lastResult.multiplier * after.bet : 0;
        expect(after.credits).toBe(before + expected);
    });
    test('setBet clamps to 1..5 in the betting phase only', () => {
        const s = createVideoPokerGame();
        expect(setBet(s, 9).bet).toBe(5);
        expect(setBet(s, 0).bet).toBe(1);
        expect(setBet(dealt(), 5).bet).toBe(1);
    });
    test('newHand resets to betting; game over at zero credits after a result', () => {
        const reset = newHand({ ...dealt(), phase: 'result' });
        expect(reset.phase).toBe('betting');
        expect(reset.hand).toEqual([]);
        expect(isGameOver({ ...dealt(), phase: 'result', credits: 0 })).toBe(true);
        expect(isGameOver({ ...dealt(), phase: 'result', credits: 5 })).toBe(false);
    });
});
//# sourceMappingURL=engine.test.js.map