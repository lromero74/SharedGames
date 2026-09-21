/**
 * Smoke tests for the shared lode-runner engine (ported verbatim from
 * ZenithGrid, which shipped it without tests): level loading, level
 * advance, and a pure update step.
 */
import { describe, test, expect } from 'vitest';
import { loadLevel, updateGame, nextLevel, TOTAL_LEVELS, COLS, ROWS, } from './engine.js';
import { LEVELS } from './levels.js';
const noInput = { left: false, right: false, up: false, down: false, digLeft: false, digRight: false };
describe('levels', () => {
    test('TOTAL_LEVELS matches the level table', () => {
        expect(TOTAL_LEVELS).toBeGreaterThan(0);
        expect(LEVELS).toHaveLength(TOTAL_LEVELS);
    });
    test('every level row fits the grid', () => {
        for (const level of LEVELS) {
            expect(level.length).toBeLessThanOrEqual(ROWS);
            for (const row of level) {
                expect(row.length).toBeLessThanOrEqual(COLS);
            }
        }
    });
});
describe('loadLevel', () => {
    test('loads level 1 with gold on the board', () => {
        const s = loadLevel(1);
        expect(s.level).toBe(1);
        expect(s.goldRemaining).toBeGreaterThan(0);
        expect(s.grid).toHaveLength(ROWS);
    });
    test('clamps out-of-range level numbers to the last level grid', () => {
        expect(loadLevel(9999).grid).toEqual(loadLevel(TOTAL_LEVELS).grid);
    });
});
describe('updateGame / nextLevel', () => {
    test('a no-input step keeps the state shape', () => {
        const s = loadLevel(1);
        const next = updateGame(s, 1 / 60, noInput);
        expect(next.grid).toHaveLength(ROWS);
        expect(next.level).toBe(1);
    });
    test('nextLevel advances the level counter', () => {
        const s = loadLevel(1);
        const next = nextLevel({ ...s, levelComplete: true });
        expect(next.level).toBe(2);
    });
});
//# sourceMappingURL=engine.test.js.map