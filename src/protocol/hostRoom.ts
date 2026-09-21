/**
 * `HostRoom` — transport-agnostic host-authoritative room referee.
 *
 * Rules enforced here (see PLAN.md decision 4):
 * - Only the host executes the engine (including all AI seats).
 * - Guests send intents; any intent outside `legalActions` is rejected
 *   and reported (anti-cheat with perks on the line).
 * - Guests receive `sanitizeForGuest` views; resync is a fresh snapshot.
 * - `gameId + rulesVersion` mismatches fail loudly.
 *
 * The room is UI-free: hosts wire `onState` to their renderer and
 * `onIllegalIntent` to their logging/telemetry.
 */

import type {
  EngineSurface,
  NetTransport,
  RoomMessage,
  SeatDecl,
  WireAction,
} from './types.js'

export interface HostRoomOptions<S, A extends { type: string }> {
  engine: EngineSurface<S, A>
  transport: NetTransport
  seats: SeatDecl[]
  /** Apply a legal intent. Returns the next state. */
  apply: (state: S, action: A, playerRef: string) => S
  onState?: (state: S, forRef: string) => void
  onIllegalIntent?: (playerRef: string, action: A) => void
  onVersionMismatch?: (got: { gameId: string; rulesVersion: number }) => void
}

export interface HostRoom<S> {
  /** Current (host) state. Guests should use the last snapshot received. */
  readonly state: S
  /** Guest-side: send an intent to the host. */
  sendIntent: (action: { type: string; [key: string]: unknown }) => void
  /** Host-side: run one AI seat. Returns false when no AI action applied. */
  runAiSeat: (ref: string) => boolean
  /**
   * Host-side: replace the state (e.g. deal the next round via the engine's
   * `nextRound`) and broadcast. No-op when called off-host.
   */
  setState: (next: S) => void
  /** Host-side: guest (re)join — send it a fresh sanitized snapshot. */
  syncGuest: (ref: string) => void
  dispose: () => void
}

/** Nobody-view ref: `sanitizeForGuest(state, '')` must hide every seat. */
export const NOBODY_REF = ''

export function createHostRoom<S, A extends { type: string }>(
  initial: S,
  opts: HostRoomOptions<S, A>,
): HostRoom<S> {
  const { engine, transport, seats, apply } = opts
  let state = initial
  const aiRefs = new Set(seats.filter(s => s.kind === 'ai').map(s => s.ref))

  const broadcast = () => {
    if (!transport.isHost) return
    if (transport.sendTo) {
      for (const s of seats) {
        if (s.ref === transport.playerRef) {
          opts.onState?.(state, s.ref)
        } else {
          transport.sendTo(s.ref, {
            type: 'state_sync',
            state: engine.sanitizeForGuest(state, s.ref),
          })
        }
      }
      return
    }
    // Broadcast-only channel: one snapshot with nobody's seat visible.
    // Guests retain their own seat locally (both apps already do this).
    transport.send({ type: 'state_sync', state: engine.sanitizeForGuest(state, NOBODY_REF) })
    opts.onState?.(state, transport.playerRef)
  }

  const applyIntent = (playerRef: string, raw: { type: string; [key: string]: unknown }): void => {
    const legal = engine.legalActions(state, playerRef)
    const match = legal.find(a => actionsEqual(a as unknown as Record<string, unknown>, raw))
    if (!match) {
      opts.onIllegalIntent?.(playerRef, raw as A)
      return
    }
    state = apply(state, match, playerRef)
    broadcast()
  }

  const disposeTransport = transport.onMessage((senderRef, msg: RoomMessage) => {
    if (isStateSync(msg)) {
      if (!transport.isHost) {
        state = msg.state as S
        opts.onState?.(state, transport.playerRef)
      }
      return
    }
    const wire = msg as WireAction
    if (wire.gameId !== engine.gameId || wire.rulesVersion !== engine.rulesVersion) {
      opts.onVersionMismatch?.({ gameId: wire.gameId, rulesVersion: wire.rulesVersion })
      return
    }
    if (transport.isHost) {
      applyIntent(senderRef, wire.action as A)
    }
  })

  return {
    get state() {
      return state
    },
    sendIntent: action => {
      transport.send({ gameId: engine.gameId, rulesVersion: engine.rulesVersion, action })
    },
    runAiSeat: ref => {
      if (!transport.isHost || !aiRefs.has(ref)) return false
      const legal = engine.legalActions(state, ref)
      if (legal.length === 0) return false
      state = apply(state, legal[0], ref)
      broadcast()
      return true
    },
    setState: next => {
      if (!transport.isHost) return
      state = next
      broadcast()
    },
    syncGuest: ref => {
      if (!transport.isHost) return
      if (transport.sendTo) {
        transport.sendTo(ref, { type: 'state_sync', state: engine.sanitizeForGuest(state, ref) })
      } else {
        transport.send({ type: 'state_sync', state: engine.sanitizeForGuest(state, NOBODY_REF) })
      }
    },
    dispose: () => {
      disposeTransport()
    },
  }
}

function actionsEqual(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

function isStateSync(msg: RoomMessage): msg is { type: 'state_sync'; state: unknown } {
  return 'state' in msg
}
