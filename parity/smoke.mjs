/**
 * Plain-node parity smoke (job-hopper harness style): imports the BUILT
 * package without any test runner and asserts the core contracts hold.
 * Run with `npm run parity` after `npm run build`.
 */
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'

const require = createRequire(import.meta.url)
const pkg = require('../dist/index.js')

assert.equal(typeof pkg.ENGINE_VERSION, 'string')
assert.equal(pkg.ENGINE_VERSION, require('../package.json').version)
assert.equal(typeof pkg.mulberry32, 'function')
assert.equal(typeof pkg.sortHand, 'function')
assert.equal(typeof pkg.shuffleDeck, 'function')
assert.equal(typeof pkg.createHostRoom, 'function')
assert.ok(Array.isArray(pkg.VARIANTS.spades))

// Determinism: same seed, same shuffle.
const { mulberry32, shuffleDeck, createDeck } = pkg
const deck = createDeck()
const a = shuffleDeck(deck, mulberry32(7))
const b = shuffleDeck(deck, mulberry32(7))
assert.deepEqual(a, b)

console.log(`parity smoke OK (shared-games ${pkg.ENGINE_VERSION})`)
