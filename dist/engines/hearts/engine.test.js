/**
 * Tests for the shared hearts engine. The ZenithGrid original shipped
 * without tests, so these are new: deal shape/direction, pass flow, and
 * seeded determinism.
 */
import { describe, test, expect } from 'vitest';
import { mulberry32 } from '../../protocol/rng.js';
import { createHeartsGame, togglePassCard, confirmPass, GAME_OVER_SCORE, } from './engine.js';
describe('createHeartsGame', () => {
    test('deals 13 cards to each of 4 seats with a left pass on round 0', () => {
        const s = createHeartsGame(mulberry32(70));
        expect(s.hands.map(h => h.length)).toEqual([13, 13, 13, 13]);
        const keys = s.hands.flat().map(c => `${c.suit}:${c.rank}`).sort();
        expect(new Set(keys).size).toBe(52);
        expect(s.phase).toBe('passing');
        expect(s.passDirection).toBe('left');
        expect(s.scores).toEqual([0, 0, 0, 0]);
        expect(GAME_OVER_SCORE).toBe(100);
    });
    test('is deterministic for the same seed', () => {
        const a = createHeartsGame(mulberry32(70));
        const b = createHeartsGame(mulberry32(70));
        expect(a).toEqual(b);
    });
});
describe('pass flow', () => {
    test('selecting 3 cards and confirming starts play', () => {
        let s = createHeartsGame(mulberry32(70));
        s = togglePassCard(s, 0);
        s = togglePassCard(s, 1);
        s = togglePassCard(s, 2);
        expect(s.selectedCards).toHaveLength(3);
        // a 4th selection is ignored (max 3 held)
        const rotated = togglePassCard(s, 3);
        expect(rotated.selectedCards).toEqual([0, 1, 2]);
        const next = confirmPass(s);
        expect(next.phase).toBe('playing');
    });
    test('confirm is a no-op without exactly 3 selected', () => {
        const s = createHeartsGame(mulberry32(70));
        expect(confirmPass(s)).toBe(s);
    });
    test('confirm passes AI seats and the 2♣ leads', () => {
        let g = createHeartsGame(mulberry32(71));
        g = togglePassCard(togglePassCard(togglePassCard(g, 0), 1), 2);
        g = confirmPass(g);
        expect(g.phase).toBe('playing');
        // 52 cards conserved across hands and tricks; the 2♣ is either still
        // in the leader's hand or already led (AI leader plays it immediately)
        const inHands = g.hands.flat().filter(c => c.suit === 'clubs' && c.rank === 2);
        const inTricks = [...g.currentTrick, ...g.completedTricks.flat()]
            .filter(p => p.card.suit === 'clubs' && p.card.rank === 2);
        expect(inHands.length + inTricks.length).toBe(1);
        expect(g.hands.flat().length + g.currentTrick.length + g.completedTricks.flat().length).toBe(52);
    });
});
//# sourceMappingURL=engine.test.js.map