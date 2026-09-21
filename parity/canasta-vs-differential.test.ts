/**
 * Differential: canonical multi-seat engine vs the vendored ZenithGrid VS
 * original (`fixtures/canasta-vs-orig.ts`, reference-only, do not edit).
 *
 * Method: stub `Math.random` with a seeded PRNG for the original (its
 * create path draws global randomness) while the new engine takes an
 * independent same-seed stream; double-deck construction and shuffle are
 * identical, so both games stay in lockstep. A scripted policy (draw from
 * stock, attempt a meld, discard; AI seats play themselves) applies to
 * both. After every action the full states must match exactly.
 */
import { describe, test, expect, vi, afterEach } from 'vitest'
import { mulberry32 } from '../src/protocol/rng.js'
import * as next from '../src/engines/canasta/multiplayer.js'
import * as orig from './fixtures/canasta-vs-orig.js'

afterEach(() => {
  vi.restoreAllMocks()
})

type AnyState = Record<string, unknown>

function stepBoth(
  o: AnyState,
  n: AnyState,
  fn: string,
  ...args: unknown[]
): [AnyState, AnyState] {
  const no = (orig as unknown as Record<string, (...a: unknown[]) => unknown>)[fn](o, ...args)
  const nn = (next as unknown as Record<string, (...a: unknown[]) => unknown>)[fn](n, ...args)
  expect(nn).toEqual(no)
  return [no as AnyState, nn as AnyState]
}

function playScripted(seed: number, maxRounds: number) {
  vi.spyOn(Math, 'random').mockImplementation(mulberry32(seed))
  const newRng = mulberry32(seed)
  let o: AnyState = orig.createVsCanastaGame(undefined) as unknown as AnyState
  let n: AnyState = next.createVsCanastaGame(undefined, newRng) as unknown as AnyState
  expect(n).toEqual(o)

  for (let r = 0; r < maxRounds; r++) {
    let guard = 0
    while ((n.phase as string) !== 'roundOver' && (n.phase as string) !== 'gameOver' && guard++ < 300) {
      const player = n.currentPlayer as number
      if ((n.phase as string) === 'draw' && !(n.hasDrawn as boolean)) {
        // vsDrawFromStock and vsAiTurn both take only state.
        ;[o, n] = stepBoth(o, n, player < 2 ? 'vsDrawFromStock' : 'vsAiTurn')
        continue
      }
      if (player < 2 && (n.phase as string) === 'meld') {
        // Attempt a 3-card meld, then discard the first card.
        ;[o, n] = stepBoth(o, n, 'vsMeldCards', player, [0, 1, 2])
        const hand = ((n.hands as unknown[][])[player] as unknown[]).length
        if (hand > 0 && (n.phase as string) === 'meld') {
          ;[o, n] = stepBoth(o, n, 'vsDiscard', player, 0)
        } else if ((n.phase as string) === 'meld') {
          ;[o, n] = stepBoth(o, n, 'vsGoOut', player)
        }
        continue
      }
      if (player >= 2) {
        ;[o, n] = stepBoth(o, n, 'vsAiTurn')
        continue
      }
      break
    }
    expect(n).toEqual(o)
    if ((n.phase as string) === 'gameOver') break
    // Next round keeps cumulative scores.
    const scores = [...((n.teamScores as number[]))]
    o = orig.createVsCanastaGame(scores) as unknown as AnyState
    n = next.createVsCanastaGame(scores, newRng) as unknown as AnyState
    expect(n).toEqual(o)
  }
}

describe('canasta VS differential', () => {
  for (const seed of [7, 80, 1234]) {
    test(`seed ${seed} holds lockstep for scripted rounds`, () => {
      playScripted(seed, 2)
    })
  }
})
