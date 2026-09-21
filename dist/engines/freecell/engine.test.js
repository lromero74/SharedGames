/**
 * Tests for the shared freecell engine. The ZenithGrid original shipped
 * without tests, so these are new: deal shape/determinism plus the
 * foundation/tableau/stack rules.
 */
import { describe, test, expect } from 'vitest';
import { mulberry32 } from '../../protocol/rng.js';
import { dealFreecell, canMoveToFoundation, canMoveToTableau, maxMovableCards, moveToFreecell, checkWin, } from './engine.js';
const card = (suit, rank) => ({ suit, rank, faceUp: true });
describe('dealFreecell', () => {
    test('deals 52 face-up cards across 8 columns (7/7/7/7/6/6/6/6)', () => {
        const s = dealFreecell(mulberry32(13));
        expect(s.tableau).toHaveLength(8);
        expect(s.tableau.map(c => c.length)).toEqual([7, 7, 7, 7, 6, 6, 6, 6]);
        const all = s.tableau.flat();
        expect(all).toHaveLength(52);
        expect(all.every(c => c.faceUp)).toBe(true);
        const keys = all.map(c => `${c.suit}:${c.rank}`).sort();
        expect(new Set(keys).size).toBe(52);
        expect(s.foundations).toEqual([[], [], [], []]);
        expect(s.freecells).toEqual([null, null, null, null]);
        expect(s.moves).toBe(0);
    });
    test('is deterministic for the same seed', () => {
        const a = dealFreecell(mulberry32(13));
        const b = dealFreecell(mulberry32(13));
        expect(a).toEqual(b);
    });
    test('fresh deal is not already won', () => {
        expect(checkWin(dealFreecell(mulberry32(13)))).toBe(false);
    });
});
describe('move rules', () => {
    test('foundations take aces first, then same-suit ascending', () => {
        expect(canMoveToFoundation(card('hearts', 1), [])).toBe(true);
        expect(canMoveToFoundation(card('hearts', 2), [])).toBe(false);
        expect(canMoveToFoundation(card('hearts', 2), [card('hearts', 1)])).toBe(true);
        expect(canMoveToFoundation(card('spades', 2), [card('hearts', 1)])).toBe(false);
    });
    test('tableau takes alternating colors descending, anything on empty', () => {
        expect(canMoveToTableau(card('spades', 5), [])).toBe(true);
        // red 6 on black 7
        expect(canMoveToTableau(card('hearts', 6), [card('spades', 7)])).toBe(true);
        // same color rejected
        expect(canMoveToTableau(card('diamonds', 6), [card('hearts', 7)])).toBe(false);
        // wrong rank rejected
        expect(canMoveToTableau(card('hearts', 5), [card('spades', 7)])).toBe(false);
    });
    test('maxMovableCards scales with free cells and empty columns', () => {
        const s = dealFreecell(mulberry32(13));
        // 4 free cells, 0 empty columns -> (4+1) * 1 = 5
        expect(maxMovableCards(s)).toBe(5);
    });
    test('moveToFreecell parks the column top card', () => {
        const s = dealFreecell(mulberry32(13));
        const top = s.tableau[0][s.tableau[0].length - 1];
        const next = moveToFreecell(s, 0);
        expect(next).not.toBeNull();
        expect(next.freecells[0]).toEqual(top);
        expect(next.tableau[0]).toHaveLength(6);
        expect(next.moves).toBe(1);
    });
});
//# sourceMappingURL=engine.test.js.map