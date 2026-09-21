/**
 * Seeded randomness contract. Engines receive an `Rng` and must never call
 * `Math.random` / `Date.now` — this keeps parity fixtures, headless
 * matches, and replays deterministic.
 */

/** Random source: returns a float in [0, 1). */
export type Rng = () => number

/**
 * Default live randomness (production use). Delegates at call time (not a
 * captured reference) so tests can stub `Math.random` and observe it.
 */
export const defaultRng: Rng = () => Math.random()

/**
 * Mulberry32 — small seedable PRNG for fixtures, tests, and deterministic
 * replays. `mulberry32(seed)()` produces the same sequence every run.
 */
export function mulberry32(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Integer in [0, max). */
export function randInt(rng: Rng, max: number): number {
  return Math.floor(rng() * max)
}
