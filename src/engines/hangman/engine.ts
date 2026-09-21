/**
 * Hangman engine — pure functions, no React, no host content.
 *
 * Guessed letters cross the boundary as `string[]` (JSON-safe; the
 * ZenithGrid original used `Set`, which cannot cross a transport or sit in
 * a snapshot). Word lists are host content and stay in the apps — callers
 * pass the active list into `selectWord` with a threaded `Rng`.
 */
import { defaultRng, type Rng } from '../../protocol/rng.js'

/** Historical default (ZenithGrid `MAX_WRONG_GUESSES`); hosts pass their own. */
export const DEFAULT_MAX_WRONG = 6

/** Pick a word from the host-provided list. Fails loudly on an empty list. */
export function selectWord(words: string[], rng: Rng = defaultRng): string {
  if (words.length === 0) throw new Error('selectWord: empty word list')
  return words[Math.floor(rng() * words.length)]
}

function upperSet(guessed: readonly string[]): Set<string> {
  return new Set(guessed.map(g => g.toUpperCase()))
}

export function getDisplayWord(word: string, guessedLetters: readonly string[]): string {
  const guessed = upperSet(guessedLetters)
  return word
    .split('')
    .map(letter => (guessed.has(letter.toUpperCase()) ? letter : '_'))
    .join(' ')
}

export function processGuess(word: string, letter: string): boolean {
  return word.toUpperCase().includes(letter.toUpperCase())
}

export function isGameWon(word: string, guessedLetters: readonly string[]): boolean {
  const guessed = upperSet(guessedLetters)
  return word
    .toUpperCase()
    .split('')
    .every(letter => guessed.has(letter.toUpperCase()))
}

export function isGameLost(wrongGuessCount: number, maxWrong: number = DEFAULT_MAX_WRONG): boolean {
  return wrongGuessCount >= maxWrong
}

export function getWrongGuesses(word: string, guessedLetters: readonly string[]): number {
  const wordLetters = new Set(word.toUpperCase().split(''))
  let count = 0
  for (const letter of guessedLetters) {
    if (!wordLetters.has(letter.toUpperCase())) count++
  }
  return count
}
