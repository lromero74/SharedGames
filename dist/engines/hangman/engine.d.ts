/**
 * Hangman engine — pure functions, no React, no host content.
 *
 * Guessed letters cross the boundary as `string[]` (JSON-safe; the
 * ZenithGrid original used `Set`, which cannot cross a transport or sit in
 * a snapshot). Word lists are host content and stay in the apps — callers
 * pass the active list into `selectWord` with a threaded `Rng`.
 */
import { type Rng } from '../../protocol/rng.js';
/** Historical default (ZenithGrid `MAX_WRONG_GUESSES`); hosts pass their own. */
export declare const DEFAULT_MAX_WRONG = 6;
/** Pick a word from the host-provided list. Fails loudly on an empty list. */
export declare function selectWord(words: string[], rng?: Rng): string;
export declare function getDisplayWord(word: string, guessedLetters: readonly string[]): string;
export declare function processGuess(word: string, letter: string): boolean;
export declare function isGameWon(word: string, guessedLetters: readonly string[]): boolean;
export declare function isGameLost(wrongGuessCount: number, maxWrong?: number): boolean;
export declare function getWrongGuesses(word: string, guessedLetters: readonly string[]): number;
//# sourceMappingURL=engine.d.ts.map