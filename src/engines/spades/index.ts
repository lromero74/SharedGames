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
