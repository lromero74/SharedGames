/**
 * Durable parity gate: replays checked-in fixtures (seed + scripted
 * actions) against the canonical engines and asserts identical digests.
 * Fixtures were captured from the original implementations; any behavior
 * change fails here and must bump `rulesVersion` deliberately.
 */
import { describe, test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { mulberry32 } from '../src/protocol/rng.js'
import * as spades from '../src/engines/spades/engine.js'
import * as inv from '../src/engines/space-invaders/engine.js'

interface Fixture {
  game: string
  seed: number
  digests: string[]
}

function load(name: string): Fixture {
  return JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf-8'))
}

const digest = (v: unknown): string => JSON.stringify(v)

describe('parity replay', () => {
  test('spades replays the baseline trick-for-trick', () => {
    const fx = load('spades-baseline.json')
    const rng = mulberry32(fx.seed)
    let s = spades.createSpadesGame(rng)
    s = spades.placeBid(s, 3)
    const out: string[] = []
    let lastTricks = 0
    for (let i = 0; i < 500 && s.phase === 'playing'; i++) {
      const valid = spades.getValidPlays(s)
      s = spades.playCard(s, valid[0])
      if (s.completedTricks.length !== lastTricks) {
        lastTricks = s.completedTricks.length
        out.push(digest({ t: s.tricksTaken, s: s.teamScores, b: s.teamBags }))
      }
    }
    out.push(digest({ phase: s.phase, scores: s.teamScores, bags: s.teamBags }))
    expect(out).toEqual(fx.digests)
  })

  test('space-invaders replays the baseline tick-for-tick', () => {
    const fx = load('space-invaders-baseline.json')
    const rng = mulberry32(fx.seed)
    let s = inv.createInitialState(1, rng)
    const out: string[] = []
    for (let i = 0; i < 600; i++) {
      if (i % 30 === 0) s = inv.firePlayerBullet(s)
      s = inv.updateGame(s, 1 / 60, Math.sin(i / 10) > 0 ? 1 : -1, rng)
      if (i % 60 === 59) {
        out.push(
          digest({
            score: s.score,
            lives: s.lives,
            aliens: s.aliens.filter(a => a.alive).length,
            pb: s.playerBullets.length,
            ab: s.alienBullets.length,
            x: Math.round(s.player.x * 100),
            ufo: s.ufo !== null,
          }),
        )
      }
    }
    expect(out).toEqual(fx.digests)
  })
})
