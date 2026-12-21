/**
 * war surface: game identity + function barrel. No turn-based
 * multiplayer surface yet — surfaces arrive with MP or results wiring,
 * per game (see PLAN.md).
 */
import type { MatchResult, SeatDecl } from '../../protocol/types.js'
import type { WarState } from './engine.js'

export const gameId = 'war'
export const rulesVersion = 1

export * from './engine.js'

/**
 * Canonical end-of-match event (repo-wide MatchResult contract — the same
 * shape every engine reports, so all hosts score all games the same way).
 * Seat convention: `seat:0` is the local player, `seat:1` is the AI.
 * Score units: cards banked by that seat over the game.
 */
export function buildMatchResult(state: WarState, appId: string, seats: SeatDecl[]): MatchResult {
  const scoreOf = (ref: string): number | null =>
    ref === 'seat:0' ? state.playerScore : ref === 'seat:1' ? state.aiScore : null
  const scored = seats.map((s) => ({ s, score: scoreOf(s.ref) ?? 0 }))
  // Winner's seat places 1st, the other 2nd; draws share 1st (spades
  // precedent). Unknown seats score 0 and place 2nd. Call only at terminal
  // states (isGameOver) — winner is null mid-game.
  const first = state.winner === 'player' ? 'seat:0' : state.winner === 'ai' ? 'seat:1' : null
  return {
    gameId,
    rulesVersion,
    appId,
    seats: scored.map(({ s, score }) => ({
      ref: s.ref,
      kind: s.kind,
      placement: first === null || s.ref === first ? 1 : 2,
      score,
    })),
    variantFlags: [],
  }
}
