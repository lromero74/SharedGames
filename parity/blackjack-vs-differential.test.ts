/**
 * Differential: canonical multi-seat engine vs the vendored ZenithGrid VS
 * original (`fixtures/blackjack-vs-orig.ts`, reference-only, do not edit).
 *
 * Method: stub `Math.random` with a seeded PRNG for the original (it draws
 * global randomness via defaulted helpers) while the new engine takes the
 * same seed directly. Shoe construction, shuffle, and draw order are
 * identical, so both games stay in lockstep; a scripted policy (split
 * pairs, double 10/11, otherwise hit under 17) chosen from visible cards
 * applies to both. After every action the full states must match exactly
 * (hands, chips, dealer, shoe, phase, messages included).
 *
 * Known intentional divergences (NOT asserted here, pinned in
 * `src/engines/blackjack/multiplayer.test.ts`):
 * - `createVsGame` / `vsDeal` take an explicit seedable RNG upstream.
 */
import { describe, test, expect, vi, afterEach } from 'vitest'
import { mulberry32 } from '../src/protocol/rng.js'
import { scoreHand } from '../src/engines/blackjack/engine.js'
import * as next from '../src/engines/blackjack/multiplayer.js'
import * as orig from './fixtures/blackjack-vs-orig.js'

afterEach(() => {
  vi.restoreAllMocks()
})

type AnyState = Record<string, unknown>

/** Fixed policy by visible cards: split pairs, double 10/11, hit under 17. */
function policy(s: AnyState): 'split' | 'double' | 'hit' | 'stand' {
  const p = (s.players as AnyState[])[s.activePlayerIndex as number]
  const hands = p.hands as AnyState[]
  const hand = hands[p.activeHandIndex as number]
  const cards = hand.cards as { rank: number }[]
  const total = (scoreHand as (c: unknown[]) => { total: number })(cards).total
  if (
    cards.length === 2 &&
    cards[0].rank === cards[1].rank &&
    (hands.length as number) < 4 &&
    (hand.bet as number) <= (p.chips as number) &&
    next.vsCanSplit(s as next.VsBlackjackState)
  ) {
    return 'split'
  }
  if (
    cards.length === 2 &&
    (total === 10 || total === 11) &&
    next.vsCanDoubleDown(s as next.VsBlackjackState)
  ) {
    return 'double'
  }
  return total < 17 ? 'hit' : 'stand'
}

const ACTIONS = {
  split: ['vsSplit', 'vsSplit'],
  double: ['vsDoubleDown', 'vsDoubleDown'],
  hit: ['vsHit', 'vsHit'],
  stand: ['vsStand', 'vsStand'],
} as const

function playScripted(seed: number, rounds: number) {
  vi.spyOn(Math, 'random').mockImplementation(mulberry32(seed))
  let o: AnyState = orig.createVsGame('easy', 1, 'Host', 2, 'Guest') as unknown as AnyState
  let n: AnyState = next.createVsGame('easy', 1, 'Host', 2, 'Guest', mulberry32(seed)) as unknown as AnyState
  expect(n).toEqual(o)

  for (let r = 0; r < rounds; r++) {
    o = orig.vsPlaceBet(o as orig.VsBlackjackState, 0, 25) as unknown as AnyState
    n = next.vsPlaceBet(n as next.VsBlackjackState, 0, 25) as unknown as AnyState
    o = orig.vsPlaceBet(o as orig.VsBlackjackState, 1, 50) as unknown as AnyState
    n = next.vsPlaceBet(n as next.VsBlackjackState, 1, 50) as unknown as AnyState
    expect(n).toEqual(o)

    o = orig.vsDeal(o as orig.VsBlackjackState) as unknown as AnyState
    n = next.vsDeal(n as next.VsBlackjackState, mulberry32(seed)) as unknown as AnyState
    expect(n).toEqual(o)

    let guard = 0
    while ((n.phase as string) === 'playerTurn' && guard++ < 40) {
      const [on, oo] = ACTIONS[policy(n)]
      o = (orig as unknown as Record<string, (s: unknown) => unknown>)[oo](o)
      n = (next as unknown as Record<string, (s: unknown) => unknown>)[on](n)
      expect(n).toEqual(o)
    }

    guard = 0
    while ((n.phase as string) === 'dealerTurn' && guard++ < 20) {
      o = orig.vsDealerStep(o as orig.VsBlackjackState) as unknown as AnyState
      n = next.vsDealerStep(n as next.VsBlackjackState) as unknown as AnyState
      expect(n).toEqual(o)
    }
    expect(n.phase as string).toBe('payout')

    o = orig.vsNewRound(o as orig.VsBlackjackState) as unknown as AnyState
    n = next.vsNewRound(n as next.VsBlackjackState) as unknown as AnyState
    expect(n).toEqual(o)
  }
}

describe('blackjack VS differential', () => {
  for (const seed of [7, 80, 1234, 99173]) {
    test(`seed ${seed} holds lockstep for 2 scripted rounds`, () => {
      playScripted(seed, 2)
    })
  }
})
