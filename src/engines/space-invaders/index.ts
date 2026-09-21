/**
 * Space-invaders engine surface. Single-player arcade game: no discrete
 * intents (movement is continuous input, not HostRoom actions), so
 * `legalActions` is always empty and `apply` is the identity.
 */
import type {
  EngineSurface,
  MatchResult,
  SeatDecl,
} from '../../protocol/types.js'
import type { Rng } from '../../protocol/rng.js'
import { defaultRng } from '../../protocol/rng.js'
import {
  createInitialState,
  type GameState,
} from './engine.js'

export const gameId = 'space-invaders'
export const rulesVersion = 1

export type InvadersAction = { type: 'noop' }

export function createGame(rng: Rng = defaultRng): GameState {
  return createInitialState(1, rng)
}

export function legalActions(_state: GameState, _playerRef: string): InvadersAction[] {
  return []
}

export function applyAction(state: GameState, _action?: InvadersAction, _playerRef?: string): GameState {
  return state
}

export function isGameOver(state: GameState): boolean {
  return state.gameOver
}

export function buildMatchResult(state: GameState, appId: string, seats: SeatDecl[]): MatchResult {
  return {
    gameId,
    rulesVersion,
    appId,
    seats: seats.map((s, i) => ({ ref: s.ref, kind: s.kind, placement: i === 0 ? 1 : 2, score: state.score })),
    variantFlags: [],
  }
}

export function sanitizeForGuest(state: GameState, _playerRef?: string): GameState {
  return state
}

export * from './engine.js'
export * from './sprites.js'

export const invadersEngine: EngineSurface<GameState, InvadersAction> = {
  gameId,
  rulesVersion,
  createGame,
  legalActions,
  isGameOver,
  buildMatchResult,
  sanitizeForGuest,
}
