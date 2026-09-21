/**
 * Shared multiplayer + results contracts. Host apps implement the
 * transport; games implement the engine surface; `HostRoom` referees.
 */

import type { Rng } from './rng.js'

export type { Rng }

// ── Identity & seats ─────────────────────────────────────────────────

export type SeatKind = 'human' | 'ai'

/** Seat declaration: who sits where before a match starts. */
export interface SeatDecl {
  /** Opaque seat reference (e.g. `seat:0`). Never a real user id. */
  ref: string
  kind: SeatKind
  /** AI difficulty label; meaningful only when kind === 'ai'. */
  difficulty?: string
}

// ── Variants ─────────────────────────────────────────────────────────

export interface VariantDef {
  /** Stable flag key used in `variantFlags` and leaderboard digests. */
  flag: string
  /** Human label shown in UIs. */
  label: string
}

/** Registry of known rule variants per game. `createGame` rejects unknown flags. */
export const VARIANTS: Record<string, VariantDef[]> = {
  spades: [{ flag: 'blindNil', label: 'Blind nil bidding' }],
  'rummy-500': [{ flag: 'classicRake', label: 'Classic rake rules' }],
}

// ── Match results ────────────────────────────────────────────────────

export interface MatchSeatResult {
  ref: string
  kind: SeatKind
  /** 1-based placement; ties share a number. */
  placement: number
  score: number
}

/** Canonical end-of-match event. Serialized as JSON (Python-safe). */
export interface MatchResult {
  gameId: string
  rulesVersion: number
  appId: string
  seats: MatchSeatResult[]
  variantFlags: string[]
}

// ── Engine surface ───────────────────────────────────────────────────

/**
 * Uniform surface every game engine exposes. `S` is the engine state
 * (plain JSON-serializable data), `A` is a game action (intent).
 */
export interface EngineSurface<S, A extends { type: string }> {
  gameId: string
  rulesVersion: number
  createGame: (rng: Rng, config?: { variantFlags?: string[] }) => S
  /** Every intent `playerRef` may legally send right now. */
  legalActions: (state: S, playerRef: string) => A[]
  isGameOver: (state: S) => boolean
  buildMatchResult: (state: S, appId: string, seats: SeatDecl[]) => MatchResult
  /**
   * Per-recipient view: the state `playerRef` may see. Unseated refs
   * (spectators) see only what every player may see.
   */
  sanitizeForGuest: (state: S, playerRef: string) => S
}

// ── Transport ────────────────────────────────────────────────────────

/** Game action envelope on the wire. */
export interface WireAction {
  gameId: string
  rulesVersion: number
  action: { type: string; [key: string]: unknown }
}

/**
 * Transport adapter a host app provides. The package never touches
 * sockets directly — ZenithGrid wraps `gameSocket`, job-hopper wraps
 * its table scaffolding.
 */
export type RoomMessage = WireAction | { type: 'state_sync'; state: unknown }

export interface NetTransport {
  /** Opaque identity of the local participant. */
  playerRef: string
  /** True on the host (the only side that executes the engine). */
  isHost: boolean
  /** Broadcast to the room. */
  send: (msg: RoomMessage) => void
  /**
   * Direct message to one seat. Optional: broadcast-only transports
   * (room-wide fan-out) omit it, and `HostRoom` falls back to a single
   * broadcast of the nobody-may-see view — guests then retain their own
   * seat locally (the pattern both apps already use).
   */
  sendTo?: (ref: string, msg: RoomMessage) => void
  /**
   * Inbound messages with the sender's seat ref. The sender always comes
   * from the transport (server-stamped), never from the payload.
   */
  onMessage: (cb: (senderRef: string, msg: RoomMessage) => void) => () => void
}
