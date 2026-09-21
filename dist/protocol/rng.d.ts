/**
 * Seeded randomness contract. Engines receive an `Rng` and must never call
 * `Math.random` / `Date.now` — this keeps parity fixtures, headless
 * matches, and replays deterministic.
 */
/** Random source: returns a float in [0, 1). */
export type Rng = () => number;
/**
 * Default live randomness (production use). Delegates at call time (not a
 * captured reference) so tests can stub `Math.random` and observe it.
 */
export declare const defaultRng: Rng;
/**
 * Mulberry32 — small seedable PRNG for fixtures, tests, and deterministic
 * replays. `mulberry32(seed)()` produces the same sequence every run.
 */
export declare function mulberry32(seed: number): Rng;
/** Integer in [0, max). */
export declare function randInt(rng: Rng, max: number): number;
//# sourceMappingURL=rng.d.ts.map