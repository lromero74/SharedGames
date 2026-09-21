/**
 * Spades engine surface: uniform contract implementation over `engine.ts`.
 * Single-human-seat engine (seat 0 acts; AI seats advance embedded) —
 * the multiplayer multi-seat variant merges in Phase 3/5.
 */
import type {
  EngineSurface,
  MatchResult,
  MatchSeatResult,
  SeatDecl,
} from '../../protocol/types.js'
import type { Rng } from '../../protocol/rng.js'
import { defaultRng } from '../../protocol/rng.js'
import {
  createSpadesGame,
  getValidPlays,
  placeBid,
  playCard,
  type CreateSpadesConfig,
  type SpadesState,
} from './engine.js'
import {
  aiChooseRoomCard,
  aiRoomBid,
  createRoomGame,
  getRoomValidPlays,
  playRoomCard,
  submitRoomBid,
  type RoomGameConfig,
  type RoomSpadesAction,
  type RoomSpadesState,
} from './multiplayer.js'

export const gameId = 'spades'
export const rulesVersion = 1

export type SpadesAction = { type: 'bid'; bid: number; blind?: boolean } | { type: 'play'; cardIndex: number }

/** Seat reference for a spades seat index. */
export function seatRef(seat: number): string {
  return `seat:${seat}`
}

function parseSeat(ref: string): number | null {
  const m = /^seat:([0-3])$/.exec(ref)
  return m ? Number(m[1]) : null
}

export function createGame(rng: Rng = defaultRng, config?: CreateSpadesConfig): SpadesState {
  return createSpadesGame(rng, config)
}

export function legalActions(state: SpadesState, playerRef: string): SpadesAction[] {
  // Sole human actor is seat 0; everyone else (AI, spectators) has no intents.
  if (parseSeat(playerRef) !== 0) return []
  if (state.phase === 'bidding' && state.biddingPlayer === 0) {
    const actions: SpadesAction[] = []
    for (let bid = 0; bid <= 13; bid++) {
      actions.push({ type: 'bid', bid })
      if (bid === 0) actions.push({ type: 'bid', bid, blind: true })
    }
    return actions
  }
  if (state.phase === 'playing' && state.currentPlayer === 0) {
    return getValidPlays(state).map(cardIndex => ({ type: 'play', cardIndex }))
  }
  return []
}

export function applyAction(state: SpadesState, action: SpadesAction, playerRef: string): SpadesState {
  if (parseSeat(playerRef) !== 0) return state
  if (action.type === 'bid' && state.phase === 'bidding') {
    return placeBid(state, action.bid, action.blind)
  }
  if (action.type === 'play' && state.phase === 'playing') {
    return playCard(state, action.cardIndex)
  }
  return state
}

export function isGameOver(state: SpadesState): boolean {
  return state.phase === 'gameOver'
}

const teamOfSeat = (seat: number): number => (seat === 0 || seat === 2 ? 0 : 1)

export function buildMatchResult(state: SpadesState, appId: string, seats: SeatDecl[]): MatchResult {
  const [a, b] = state.teamScores
  const placements = seats.map(s => {
    const seat = parseSeat(s.ref)
    const teamScore = seat === null ? 0 : state.teamScores[teamOfSeat(seat)]
    return { s, teamScore }
  })
  // Two teams only: winners place 1st, losers 2nd, ties share 1st.
  const best = Math.max(...placements.map(p => p.teamScore))
  const results: MatchSeatResult[] = placements.map(({ s, teamScore }) => {
    const seat = parseSeat(s.ref)
    return {
      ref: s.ref,
      kind: s.kind,
      placement: teamScore === best ? 1 : 2,
      score: seat === null ? 0 : state.teamScores[teamOfSeat(seat)],
    }
  })
  return {
    gameId,
    rulesVersion,
    appId,
    seats: results,
    variantFlags: [...(state.variants ?? [])],
  }
}

export function sanitizeForGuest(state: SpadesState, playerRef: string): SpadesState {
  const seat = parseSeat(playerRef)
  return {
    ...state,
    hands: state.hands.map((h, i) => (i === seat ? h : [])),
  }
}

export * from './engine.js'

export const spadesEngine: EngineSurface<SpadesState, SpadesAction> = {
  gameId,
  rulesVersion,
  createGame,
  legalActions,
  isGameOver,
  buildMatchResult,
  sanitizeForGuest,
}

// ── Multi-seat room surface (Phase 3) ────────────────────────────────
// Same gameId, `roomRulesVersion`: action shapes match single-seat play but
// legality is per-seat — humans choose freely, AI seats expose exactly the
// host policy move that `HostRoom.runAiSeat` executes.

export const roomRulesVersion = 2

/** The host policy move for an AI seat, or null when it has nothing to do. */
function roomPolicyAction(state: RoomSpadesState, seat: number): RoomSpadesAction | null {
  if (state.phase === 'bidding' && state.bids[seat] === null) {
    return { type: 'bid', bid: aiRoomBid(state.hands[seat]) }
  }
  if (state.phase === 'playing' && state.currentPlayer === seat) {
    return { type: 'play', cardIndex: aiChooseRoomCard(state.hands[seat], state) }
  }
  return null
}

export function roomLegalActions(state: RoomSpadesState, playerRef: string): RoomSpadesAction[] {
  const seat = parseSeat(playerRef)
  if (seat === null) return []
  if (!state.humanSeats.includes(seat)) {
    const policy = roomPolicyAction(state, seat)
    return policy ? [policy] : []
  }
  if (state.phase === 'bidding' && state.bids[seat] === null) {
    const actions: RoomSpadesAction[] = []
    for (let bid = 0; bid <= 13; bid++) {
      actions.push({ type: 'bid', bid })
      if (bid === 0 && (state.variants ?? []).includes('blindNil')) {
        actions.push({ type: 'bid', bid, blind: true })
      }
    }
    return actions
  }
  if (state.phase === 'playing' && state.currentPlayer === seat) {
    return getRoomValidPlays(state, seat).map(cardIndex => ({ type: 'play', cardIndex }))
  }
  return []
}

export function applyRoomAction(
  state: RoomSpadesState,
  action: RoomSpadesAction,
  playerRef: string,
): RoomSpadesState {
  const seat = parseSeat(playerRef)
  if (seat === null) return state
  if (!state.humanSeats.includes(seat)) {
    // AI seats accept exactly their policy move (defense in depth: HostRoom
    // already limits AI seats to roomLegalActions, which is this same move).
    const policy = roomPolicyAction(state, seat)
    if (!policy || JSON.stringify(policy) !== JSON.stringify(action)) return state
  }
  if (action.type === 'bid' && state.phase === 'bidding') {
    return submitRoomBid(state, seat, action.bid, action.blind)
  }
  if (action.type === 'play' && state.phase === 'playing') {
    return playRoomCard(state, seat, action.cardIndex)
  }
  return state
}

export function isRoomGameOver(state: RoomSpadesState): boolean {
  return state.phase === 'gameOver'
}

function roomTeamOfSeat(state: RoomSpadesState, seat: number): number {
  return state.teams[0].includes(seat) ? 0 : 1
}

export function buildRoomMatchResult(
  state: RoomSpadesState,
  appId: string,
  seats: SeatDecl[],
): MatchResult {
  const best = Math.max(state.teamScores[0], state.teamScores[1])
  const results: MatchSeatResult[] = seats.map(s => {
    const seat = parseSeat(s.ref)
    const teamScore = seat === null ? 0 : state.teamScores[roomTeamOfSeat(state, seat)]
    return {
      ref: s.ref,
      kind: s.kind,
      placement: teamScore === best ? 1 : 2,
      score: teamScore,
    }
  })
  return {
    gameId,
    rulesVersion: roomRulesVersion,
    appId,
    seats: results,
    variantFlags: [...(state.variants ?? [])],
  }
}

export function sanitizeRoomForGuest(state: RoomSpadesState, playerRef: string): RoomSpadesState {
  const seat = parseSeat(playerRef)
  return {
    ...state,
    hands: state.hands.map((h, i) => (i === seat ? h : [])),
  }
}

export const spadesRoomEngine: EngineSurface<RoomSpadesState, RoomSpadesAction> = {
  gameId,
  rulesVersion: roomRulesVersion,
  createGame: (rng, config) => createRoomGame(rng, config),
  legalActions: roomLegalActions,
  isGameOver: isRoomGameOver,
  buildMatchResult: buildRoomMatchResult,
  sanitizeForGuest: sanitizeRoomForGuest,
}

export * from './multiplayer.js'
export * from './scoring.js'
