/**
 * Tests for the shared shalas engine. The ZenithGrid original shipped
 * without tests, so these are new: deal shape (both modes), play rules,
 * and seeded determinism.
 */
import { describe, it, expect } from 'vitest';
import { mulberry32 } from '../../protocol/rng.js';
import { createShalasGame, canPlay } from './engine.js';
const card = (suit, rank) => ({ suit, rank, faceUp: true });
describe('createShalasGame', () => {
    it('deals the four rows plus draw stack in 1-player mode', () => {
        const s = createShalasGame(1, mulberry32(60));
        expect(s.hand).toHaveLength(5);
        expect(s.secondRow).toHaveLength(4);
        expect(s.stackRow).toHaveLength(4);
        expect(s.stackRow.every(s => s.length === 3)).toBe(true);
        expect(s.pairRow).toHaveLength(3);
        expect(s.opponentHand).toHaveLength(0);
        // 52 - (5+4+12+6) = 25 left in the draw stack
        expect(s.drawStack).toHaveLength(25);
        expect(s.phase).toBe('playing');
        expect(s.effectiveRank).toBe(0);
    });
    it('deals a 5-card opponent hand in 2-player mode', () => {
        const s = createShalasGame(2, mulberry32(60));
        expect(s.opponentHand).toHaveLength(5);
        expect(s.drawStack).toHaveLength(20);
    });
    it('is deterministic for the same seed', () => {
        const a = createShalasGame(1, mulberry32(60));
        const b = createShalasGame(1, mulberry32(60));
        expect(a).toEqual(b);
    });
});
describe('canPlay', () => {
    it('allows anything on an empty discard', () => {
        const s = createShalasGame(1, mulberry32(60));
        expect(canPlay(card('hearts', 4), s)).toBe(true);
    });
    it('specials (2/7/10) and aces are always playable', () => {
        const s = { ...createShalasGame(1, mulberry32(60)), effectiveRank: 13 };
        expect(canPlay(card('hearts', 2), s)).toBe(true);
        expect(canPlay(card('hearts', 7), s)).toBe(true);
        expect(canPlay(card('hearts', 10), s)).toBe(true);
        expect(canPlay(card('hearts', 1), s)).toBe(true);
    });
    it('otherwise requires rank >= effective rank; king blocked on ace', () => {
        const s = { ...createShalasGame(1, mulberry32(60)), effectiveRank: 9 };
        expect(canPlay(card('hearts', 9), s)).toBe(true);
        expect(canPlay(card('hearts', 12), s)).toBe(true);
        expect(canPlay(card('hearts', 5), s)).toBe(false);
        const aceTop = { ...s, aceOnTop: true };
        expect(canPlay(card('hearts', 13), aceTop)).toBe(false);
    });
});
//# sourceMappingURL=engine.test.js.map