/**
 * Crossword puzzle engine — pure logic, no side effects.
 *
 * Generates themed crossword puzzles deterministically from a date + difficulty seed.
 * Uses Mulberry32 PRNG for reproducibility and an intersection-based word placement
 * algorithm to build grids.
 */
import type { ThemeBank } from './themes.js';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type Direction = 'across' | 'down';
export interface PlacedWord {
    word: string;
    clue: string;
    row: number;
    col: number;
    direction: Direction;
    number: number;
}
export interface CrosswordCell {
    letter: string;
    number: number | null;
    isBlack: boolean;
}
export interface CrosswordPuzzle {
    grid: CrosswordCell[][];
    width: number;
    height: number;
    placedWords: PlacedWord[];
    theme: string;
    difficulty: Difficulty;
    dateStr: string;
}
/** Mulberry32 — fast, deterministic 32-bit PRNG. Returns floats in [0, 1). */
export declare function createSeededRng(seed: number): () => number;
/** Generate a seed from date + difficulty using djb2 hash. */
export declare function getDailySeed(dateStr: string, difficulty: Difficulty): number;
/** Get today's date as YYYY-MM-DD. */
export declare function getTodayString(): string;
/** Seeded Fisher-Yates shuffle (mutates in place, returns same array). */
export declare function seededShuffle<T>(arr: T[], rng: () => number): T[];
/** Generate a crossword puzzle deterministically from date + difficulty. */
export declare function generatePuzzle(dateStr: string, difficulty: Difficulty, themes: ThemeBank): CrosswordPuzzle;
/** Create an empty user input grid matching puzzle dimensions. */
export declare function createEmptyUserGrid(puzzle: CrosswordPuzzle): string[][];
/** Check if a specific cell's input matches the solution. */
export declare function isCellCorrect(puzzle: CrosswordPuzzle, row: number, col: number, input: string): boolean;
/** Check if the entire puzzle is solved correctly. */
export declare function isPuzzleComplete(puzzle: CrosswordPuzzle, userGrid: string[][]): boolean;
/** Get the cells belonging to a specific word. */
export declare function getWordCells(word: PlacedWord): [number, number][];
/** Find which placed word(s) a cell belongs to. */
export declare function getWordsAtCell(puzzle: CrosswordPuzzle, row: number, col: number): PlacedWord[];
//# sourceMappingURL=engine.d.ts.map