/**
 * Tests for the shared hangman engine — ported from ZenithGrid's
 * `hangmanEngine.test.ts` with two seam changes:
 * - guessed letters cross the boundary as `string[]` (JSON-safe), not `Set`.
 * - `selectWord` takes the word list + a threaded `Rng` (word lists are
 *   host content and stay in the apps).
 */
import { describe, test, expect } from 'vitest';
import { mulberry32 } from '../../protocol/rng.js';
import { getDisplayWord, getWrongGuesses, isGameLost, isGameWon, processGuess, selectWord, } from './engine.js';
const WORDS = ['HELLO', 'WORLD', 'SHARED'];
describe('selectWord', () => {
    test('returns a word from the given list', () => {
        expect(WORDS).toContain(selectWord(WORDS, mulberry32(1)));
    });
    test('is deterministic for the same seed', () => {
        expect(selectWord(WORDS, mulberry32(3))).toBe(selectWord(WORDS, mulberry32(3)));
    });
    test('rejects an empty list instead of returning undefined', () => {
        expect(() => selectWord([], mulberry32(1))).toThrow(/empty/);
    });
});
describe('getDisplayWord', () => {
    test('shows underscores for all letters when no guesses', () => {
        expect(getDisplayWord('HELLO', [])).toBe('_ _ _ _ _');
    });
    test('reveals guessed letters', () => {
        expect(getDisplayWord('HELLO', ['H', 'L'])).toBe('H _ L L _');
    });
    test('reveals full word when all letters guessed', () => {
        expect(getDisplayWord('HI', ['H', 'I'])).toBe('H I');
    });
    test('handles single character word', () => {
        expect(getDisplayWord('A', ['A'])).toBe('A');
    });
    test('is case-insensitive on guesses, preserves word case', () => {
        expect(getDisplayWord('Hello', ['h'])).toBe('H _ _ _ _');
    });
});
describe('processGuess', () => {
    test('returns true for correct guess', () => {
        expect(processGuess('HELLO', 'H')).toBe(true);
    });
    test('returns false for incorrect guess', () => {
        expect(processGuess('HELLO', 'Z')).toBe(false);
    });
    test('is case-insensitive', () => {
        expect(processGuess('HELLO', 'h')).toBe(true);
    });
});
describe('isGameWon', () => {
    test('returns false when letters remain hidden', () => {
        expect(isGameWon('HELLO', ['H', 'E'])).toBe(false);
    });
    test('returns true when all letters guessed', () => {
        expect(isGameWon('HELLO', ['H', 'E', 'L', 'O'])).toBe(true);
    });
    test('returns true even with extra guesses', () => {
        expect(isGameWon('HI', ['H', 'I', 'Z', 'X'])).toBe(true);
    });
});
describe('isGameLost', () => {
    test('returns false when under max wrong guesses', () => {
        expect(isGameLost(5)).toBe(false);
    });
    test('returns true at max wrong guesses', () => {
        expect(isGameLost(6)).toBe(true);
    });
    test('returns true above max wrong guesses', () => {
        expect(isGameLost(7)).toBe(true);
    });
    test('honors an explicit limit', () => {
        expect(isGameLost(5, 5)).toBe(true);
        expect(isGameLost(4, 5)).toBe(false);
    });
});
describe('getWrongGuesses', () => {
    test('returns 0 when all guesses correct', () => {
        expect(getWrongGuesses('HELLO', ['H', 'E', 'L', 'O'])).toBe(0);
    });
    test('counts only wrong guesses', () => {
        expect(getWrongGuesses('HELLO', ['H', 'Z', 'X'])).toBe(2);
    });
    test('returns 0 with no guesses', () => {
        expect(getWrongGuesses('HELLO', [])).toBe(0);
    });
    test('is case-insensitive', () => {
        expect(getWrongGuesses('HELLO', ['h', 'z'])).toBe(1);
    });
});
//# sourceMappingURL=engine.test.js.map