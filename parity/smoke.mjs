/**
 * Plain-node parity smoke (job-hopper harness style): imports the BUILT
 * package without any test runner and asserts the core contracts hold.
 * Run with `npm run parity` after `npm run build`.
 */
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import * as proto from '../dist/protocol/index.js'
import * as spades from '../dist/engines/spades/index.js'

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

// Headless 2-human + 2-AI spades room match over loopback transports,
// driven entirely through the BUILT barrels (catches export wiring misses).
{
  const seatRef = spades.seatRef
  const seats = [
    { ref: seatRef(0), kind: 'human' },
    { ref: seatRef(1), kind: 'human' },
    { ref: seatRef(2), kind: 'ai' },
    { ref: seatRef(3), kind: 'ai' },
  ]
  const hostCbs = new Set()
  const guestCbs = new Set()
  const hub = (sender, msg) => {
    const targets = 'state' in msg ? [...guestCbs, ...hostCbs] : [...hostCbs]
    for (const cb of targets) cb(sender, msg)
  }
  const transport = (ref, isHost) => ({
    playerRef: ref,
    isHost,
    send: msg => hub(ref, msg),
    sendTo: (to, msg) => {
      if (to === seatRef(1)) for (const cb of guestCbs) cb(ref, msg)
    },
    onMessage: cb => {
      ;(isHost ? hostCbs : guestCbs).add(cb)
      return () => {
        ;(isHost ? hostCbs : guestCbs).delete(cb)
      }
    },
  })
  let illegal = 0
  const apply = (state, action, ref) => spades.applyRoomAction(state, action, ref)
  const room = proto.createHostRoom(spades.createRoomGame(mulberry32(21)), {
    engine: spades.spadesRoomEngine,
    transport: transport(seatRef(0), true),
    seats,
    apply,
    onIllegalIntent: () => {
      illegal++
    },
  })
  const guestRoom = proto.createHostRoom(room.state, {
    engine: spades.spadesRoomEngine,
    transport: transport(seatRef(1), false),
    seats,
    apply,
  })
  guestRoom.sendIntent({ type: 'play', cardIndex: 0 }) // illegal during bidding
  assert.equal(illegal, 1)

  let guard = 0
  while (!spades.isRoomGameOver(room.state) && guard++ < 5000) {
    const s = room.state
    if (s.phase === 'roundOver') {
      room.setState(spades.nextRoomRound(s, mulberry32(1000 + guard)))
      continue
    }
    if (s.phase === 'bidding') {
      if (s.bids[0] === null) room.sendIntent({ type: 'bid', bid: 3 })
      if (s.bids[1] === null) guestRoom.sendIntent({ type: 'bid', bid: 2 })
      room.runAiSeat(seatRef(2))
      room.runAiSeat(seatRef(3))
      continue
    }
    if (s.phase === 'playing') {
      const cur = s.currentPlayer
      if (cur <= 1) {
        const valid = spades.getRoomValidPlays(s, cur)
        const action = { type: 'play', cardIndex: valid[0] }
        if (cur === 0) room.sendIntent(action)
        else guestRoom.sendIntent(action)
      } else {
        assert.equal(room.runAiSeat(seatRef(cur)), true)
      }
      continue
    }
    throw new Error(`stuck in phase ${s.phase}`)
  }
  assert.equal(spades.isRoomGameOver(room.state), true)
  const result = spades.buildRoomMatchResult(room.state, 'zenith-grid', seats)
  assert.equal(result.gameId, 'spades')
  assert.equal(result.rulesVersion, spades.roomRulesVersion)
  assert.equal(result.seats.length, 4)
  assert.ok(result.seats.some(x => x.placement === 1))
  // guest views never leak other hands
  const view = spades.sanitizeRoomForGuest(room.state, seatRef(1))
  assert.equal(view.hands.flat().length, view.hands[1].length)
  room.dispose()
  guestRoom.dispose()
  console.log(
    `room match OK: ${result.seats.map(x => `${x.ref}=P${x.placement}(${x.score})`).join(' ')}`,
  )
}

console.log(`parity smoke OK (shared-games ${pkg.ENGINE_VERSION})`)
