/**
 * Differential: canonical multi-seat engine vs the vendored ZenithGrid VS
 * original (`fixtures/spades-vs-orig.ts`, reference-only, do not edit).
 *
 * Method: stub `Math.random` with a seeded PRNG for the original (it draws
 * global randomness) while the new engine takes the same seed directly.
 * Shuffle/deal/sort implementations are identical, so both games stay in
 * lockstep; scripted (non-AI) plays chosen by card identity apply to both.
 * After every step the normalized states must match exactly — mechanics,
 * trick flow, and scoring included. Message strings and variant bookkeeping
 * (`blindNilBids` vs `bidTypes`) are compared structurally, not literally.
 *
 * Known intentional divergences (NOT asserted here, pinned in
 * `src/engines/spades/multiplayer.test.ts`):
 * - AI card choice when the configured teammate (not `(current+2)%4`) wins.
 * - Blind-nil bids require the `blindNil` variant flag in the new engine.
 */
import { describe, test, expect, vi } from 'vitest'
import { mulberry32 } from '../src/protocol/rng.js'
import type { Card } from '../src/utils/cards.js'
import {
  aiRoomBid,
  createRoomGame,
  getRoomValidPlays,
  nextRoomRound,
  playRoomCard,
  submitRoomBid,
  type RoomSpadesState,
} from '../src/engines/spades/multiplayer.js'
import * as orig from './fixtures/spades-vs-orig.js'

const valueOf = (c: Card): number => (c.rank === 1 ? 14 : c.rank)

/** Lowest card by (value, suit) — deterministic scripted policy by identity. */
function pickCard(hand: Card[], valid: number[]): number {
  return valid
    .map(i => ({ i, c: hand[i] }))
    .sort((a, b) => valueOf(a.c) - valueOf(b.c) || a.c.suit.localeCompare(b.c.suit))[0].i
}

function normalizeNew(s: RoomSpadesState) {
  return {
    hands: s.hands,
    currentTrick: s.currentTrick,
    completedTricks: s.completedTricks,
    bids: s.bids,
    tricksTaken: s.tricksTaken,
    teamScores: s.teamScores,
    teamBags: s.teamBags,
    phase: s.phase,
    currentPlayer: s.currentPlayer,
    leadPlayer: s.leadPlayer,
    spadesBroken: s.spadesBroken,
    roundNumber: s.roundNumber,
    blind: s.bidTypes.map(t => t === 'blind'),
  }
}

function normalizeOrig(s: orig.SpadesVsState) {
  return {
    hands: s.hands,
    currentTrick: s.currentTrick,
    completedTricks: s.completedTricks,
    bids: s.bids,
    tricksTaken: s.tricksTaken,
    teamScores: s.teamScores,
    teamBags: s.teamBags,
    phase: s.phase,
    currentPlayer: s.currentPlayer,
    leadPlayer: s.leadPlayer,
    spadesBroken: s.spadesBroken,
    roundNumber: s.roundNumber,
    blind: s.blindNilBids,
  }
}

function expectLockstep(o: orig.SpadesVsState, n: RoomSpadesState): void {
  expect(normalizeNew(n)).toEqual(normalizeOrig(o))
}

describe('spades room engine differential vs VS original', () => {
  // human bids per seed: [seat0 bid, seat0 blind?, seat1 bid]
  const scripts: Array<{ seed: number; b0: number; blind0: boolean; b1: number }> = [
    { seed: 1, b0: 3, blind0: false, b1: 2 },
    { seed: 2, b0: 0, blind0: false, b1: 4 },
    { seed: 3, b0: 0, blind0: true, b1: 1 },
    { seed: 4, b0: 5, blind0: false, b1: 5 },
  ]

  for (const { seed, b0, blind0, b1 } of scripts) {
    test(`seed ${seed}: two lockstep rounds (b0=${b0}${blind0 ? ' blind' : ''}, b1=${b1})`, () => {
      // One continuing sequence per side: the original draws global
      // Math.random, the new engine draws its threaded rng. Deals consume
      // exactly 51 draws each (nothing else touches randomness), so both
      // rounds stay in lockstep without reseeding.
      const stubRng = mulberry32(seed)
      const stub = vi.spyOn(Math, 'random').mockImplementation(() => stubRng())
      const rngNew = mulberry32(seed)
      try {
        let o = orig.createVsSpadesGame()
        let n = createRoomGame(rngNew)
        expectLockstep(o, n)

        const bidBoth = () => {
          // seat 1 bids first (any order), then seat 0
          o = orig.submitBid(o, 1, b1)
          n = submitRoomBid(n, 1, b1)
          expectLockstep(o, n)
          o = orig.submitBid(o, 0, b0, blind0)
          n = submitRoomBid(n, 0, b0, blind0)
          // original auto-bids AI seats on the second human bid; drive the
          // new engine's AI seats explicitly with the (identical) policy
          n = submitRoomBid(n, 2, aiRoomBid(n.hands[2]))
          n = submitRoomBid(n, 3, aiRoomBid(n.hands[3]))
          expectLockstep(o, n)
          expect(n.phase).toBe('playing')
        }

        for (let round = 0; round < 2; round++) {
          bidBoth()
          let guard = 0
          while (n.phase === 'playing' && guard++ < 60) {
            const p = n.currentPlayer
            expect(o.currentPlayer).toBe(p)
            const validOrig = orig.getValidPlays(o, p)
            const validNew = getRoomValidPlays(n, p)
            expect(validNew).toEqual(validOrig)
            const idx = pickCard(n.hands[p], validNew)
            // same card at the same index in both (hands are identical)
            expect(o.hands[p][idx]).toEqual(n.hands[p][idx])
            o = orig.playCardInState(o, p, idx)
            n = playRoomCard(n, p, idx)
            expectLockstep(o, n)
          }
          expect(n.phase).toBe('roundOver')
          expect(o.phase).toBe('roundOver')
          o = orig.nextRound(o)
          n = nextRoomRound(n, rngNew)
          expectLockstep(o, n)
        }
      } finally {
        stub.mockRestore()
      }
    })
  }
})
