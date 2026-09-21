/**
 * Memory card matching game engine — pure functions, immutable state.
 *
 * Handles deck creation, card flipping, match checking, and game
 * completion detection. Seams vs the ZenithGrid original: deck creation
 * takes a threaded `Rng` (the original drew global `Math.random`, with a
 * separate `createSeededDeck` duplicate for multiplayer sync — now one
 * core, with `createSeededDeck` kept as the explicit-rng alias the MP
 * component already imports). The emoji symbol set and grid configs are
 * canonical game constants; hosts may pass their own symbols.
 */
import { defaultRng, type Rng } from '../../protocol/rng.js'

export interface Card {
  id: number
  symbol: string
  flipped: boolean
  matched: boolean
  matchedBy?: number // Player index who matched this pair (VS mode only)
}

export type GridSize = 'easy' | 'medium' | 'hard'

export const SYMBOLS = [
  '🐶', '🐱', '🐭', '🐹', '🐰',
  '🦊', '🐻', '🐼', '🐨', '🐯',
  '🦁', '🐮', '🐷', '🐸', '🐵',
  '🐔', '🐧', '🐦', '🦄', '🐝',
]

const GRID_CONFIG: Record<GridSize, { rows: number; cols: number; pairs: number }> = {
  easy: { rows: 3, cols: 4, pairs: 6 },
  medium: { rows: 4, cols: 4, pairs: 8 },
  hard: { rows: 4, cols: 6, pairs: 12 },
}

/** Get grid dimensions and pair count for a difficulty level. */
export function getGridDimensions(size: GridSize): { rows: number; cols: number; pairs: number } {
  return GRID_CONFIG[size]
}

/** Fisher-Yates shuffle driven by the given rng. */
function shuffled<T>(arr: T[], rng: Rng): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function buildDeck(symbols: string[], pairCount: number, rng: Rng): Card[] {
  const cards: Card[] = []
  for (let i = 0; i < pairCount; i++) {
    const symbol = symbols[i % symbols.length]
    cards.push(
      { id: i * 2, symbol, flipped: false, matched: false },
      { id: i * 2 + 1, symbol, flipped: false, matched: false },
    )
  }
  return shuffled(cards, rng)
}

/** Create a shuffled deck of card pairs (live randomness by default). */
export function createDeck(pairCount: number, rng: Rng = defaultRng): Card[] {
  return buildDeck(SYMBOLS.slice(0, pairCount), pairCount, rng)
}

/** Create a shuffled deck with an explicit rng (multiplayer sync). */
export function createSeededDeck(pairCount: number, rng: Rng): Card[] {
  return buildDeck(SYMBOLS.slice(0, pairCount), pairCount, rng)
}

/** Flip a card at the given index. Skips already-matched cards. Returns new array. */
export function flipCard(cards: Card[], index: number): Card[] {
  return cards.map((card, i) => {
    if (i !== index) return { ...card }
    if (card.matched) return { ...card }
    return { ...card, flipped: !card.flipped }
  })
}

/** Check if two cards have the same symbol. */
export function checkMatch(card1: Card, card2: Card): boolean {
  return card1.symbol === card2.symbol
}

/** Check if all cards in the deck are matched. */
export function checkGameComplete(cards: Card[]): boolean {
  return cards.every(card => card.matched)
}

/** Convert total flip count to move count (every 2 flips = 1 move). */
export function countMoves(flippedCount: number): number {
  return Math.floor(flippedCount / 2)
}
