/**
 * Wordle game engine — pure logic, no React.
 *
 * Handles guess evaluation, keyboard state, hard mode checking,
 * and daily word selection. Verbatim port of the ZenithGrid engine (no
 * randomness to thread; dictionaries stay host-side). `getDailyWord`
 * takes the date explicitly, so headless runs are deterministic.
 */
export type LetterResult = 'correct' | 'present' | 'absent';
export type KeyboardState = Record<string, LetterResult>;
export interface PreviousGuess {
    guess: string;
    evaluation: LetterResult[];
}
/**
 * Evaluate a guess against the answer.
 * Returns array of 5 LetterResults.
 *
 * Algorithm:
 * 1. First pass: mark correct letters and track remaining answer letters
 * 2. Second pass: mark present/absent from remaining
 */
export declare function evaluateGuess(guess: string, answer: string): LetterResult[];
/** Check if a word is in the dictionary. Case-insensitive. */
export declare function isValidWord(word: string, dictionary: string[]): boolean;
/** Get the daily word based on date. Deterministic selection. */
export declare function getDailyWord(answerList: string[], date: Date): string;
/**
 * Update keyboard state after a guess.
 * Priority: correct > present > absent (never downgrade).
 */
export declare function updateKeyboardState(state: KeyboardState, guess: string, evaluation: LetterResult[]): KeyboardState;
/**
 * Check hard mode constraints.
 * Returns null if valid, or an error message string.
 *
 * Rules:
 * - Any letter marked 'correct' in previous guesses must be in the same position
 * - Any letter marked 'present' in previous guesses must appear somewhere
 */
export declare function checkHardMode(guess: string, previousGuesses: PreviousGuess[]): string | null;
//# sourceMappingURL=engine.d.ts.map