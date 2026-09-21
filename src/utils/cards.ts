/**
 * Shared card helpers. Canonical home for deck/shuffle/sort logic used by
 * every card engine — ported from ZenithGrid's `cardUtils` (including the
 * 6-way `sortHand` unification), with randomness injected for
 * determinism.
 */

import type { Rng } from '../protocol/rng.js'
import { defaultRng } from '../protocol/rng.js'

export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades'

export const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades']

export interface Card {
  suit: Suit
  rank: number // 1=Ace, 2-10, 11=Jack, 12=Queen, 13=King, 0=unknown/hidden
  faceUp: boolean
}

/** Display suit order shared by hand sorting (clubs, diamonds, hearts, spades). */
export const SORT_SUIT_ORDER: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']

/**
 * Sort a hand by suit then rank (returns a new array). Pass `aceHigh` for
 * games where aces rank above kings (spades, bridge); default ace-low
 * suits rummy-style games (rummy, gin).
 */
export function sortHand(hand: Card[], aceHigh = false): Card[] {
  return [...hand].sort((a, b) => {
    const si = SORT_SUIT_ORDER.indexOf(a.suit) - SORT_SUIT_ORDER.indexOf(b.suit)
    if (si !== 0) return si
    const va = a.rank === 1 && aceHigh ? 14 : a.rank
    const vb = b.rank === 1 && aceHigh ? 14 : b.rank
    return va - vb
  })
}

/**
 * Create a standard 52-card deck, all face-down. Suit order matches the
 * primary consumer's deck (hearts first) so seeded shuffles agree
 * trick-for-trick; order is irrelevant once shuffled.
 */
export function createDeck(): Card[] {
  const deck: Card[] = []
  const suits: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades']
  for (const suit of suits) {
    for (let rank = 1; rank <= 13; rank++) {
      deck.push({ suit, rank, faceUp: false })
    }
  }
  return deck
}

/**
 * Create a 108-card double deck with 4 jokers (for Canasta).
 * Jokers use rank 0. Order is irrelevant once shuffled.
 */
export function createDoubleDeck(): Card[] {
  const cards: Card[] = []
  for (let d = 0; d < 2; d++) {
    for (const suit of SUITS) {
      for (let rank = 1; rank <= 13; rank++) {
        cards.push({ suit, rank, faceUp: true })
      }
    }
  }
  // 4 jokers (rank 0)
  cards.push({ suit: 'spades', rank: 0, faceUp: true })
  cards.push({ suit: 'spades', rank: 0, faceUp: true })
  cards.push({ suit: 'hearts', rank: 0, faceUp: true })
  cards.push({ suit: 'hearts', rank: 0, faceUp: true })
  return cards
}

/**
 * Create a 24-card euchre deck (9 through Ace in each suit).
 * Order is irrelevant once shuffled.
 */
export function createEuchreDeck(): Card[] {
  const deck: Card[] = []
  for (const suit of SUITS) {
    for (const rank of [9, 10, 11, 12, 13, 1]) {
      deck.push({ suit, rank, faceUp: true })
    }
  }
  return deck
}

/** Fisher-Yates shuffle (returns a new array). Deterministic given `rng`. */
export function shuffleDeck(deck: Card[], rng: Rng = defaultRng): Card[] {
  const shuffled = deck.map(c => ({ ...c }))
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

// ── Display helpers (ported from ZenithGrid cardUtils) ─────────────────

export type Color = 'red' | 'black'

export const SUIT_SYMBOLS: Record<Suit, string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
}

export function getCardColor(card: Card): Color {
  return card.suit === 'hearts' || card.suit === 'diamonds' ? 'red' : 'black'
}

export function getRankDisplay(rank: number): string {
  if (rank === 1) return 'A'
  if (rank === 11) return 'J'
  if (rank === 12) return 'Q'
  if (rank === 13) return 'K'
  return String(rank)
}

export function getSuitSymbol(suit: Suit): string {
  return SUIT_SYMBOLS[suit]
}

/** Create a multi-deck shoe (e.g. 6 decks for Blackjack). */
export function createShoe(deckCount: number, rng: Rng = defaultRng): Card[] {
  const shoe: Card[] = []
  for (let d = 0; d < deckCount; d++) {
    shoe.push(...createDeck())
  }
  return shuffleDeck(shoe, rng)
}
