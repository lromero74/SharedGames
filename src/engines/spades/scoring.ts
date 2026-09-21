/**
 * Shared spades round scorer — the single source of truth for partnership
 * scoring (bids, nil bonuses, bags, bag penalties).
 *
 * Both the single-human-seat engine (`engine.ts`, teams [[0,2],[1,3]]) and
 * the multi-seat room engine (`multiplayer.ts`, default teams [[0,1],[2,3]])
 * score through here; only the team pairing (and the blind-nil bookkeeping
 * feeding `blindSeats`) differs. Pure: inputs are never mutated.
 */
import { BAG_PENALTY, BAG_PENALTY_THRESHOLD, BLIND_NIL_BONUS, NIL_BONUS } from './engine.js'

export interface SpadesRoundScore {
  bids: [number, number, number, number]
  /** True per seat bidding blind nil (worth double). */
  blindSeats: boolean[]
  tricksTaken: number[]
  teams: [[number, number], [number, number]]
  teamScores: [number, number]
  teamBags: [number, number]
}

export function scoreSpadesRound(input: SpadesRoundScore): {
  teamScores: [number, number]
  teamBags: [number, number]
} {
  const teamScores: [number, number] = [...input.teamScores]
  const teamBags: [number, number] = [...input.teamBags]

  for (let team = 0; team < 2; team++) {
    const [p1, p2] = input.teams[team]
    const teamBid = input.bids[p1] + input.bids[p2]
    const teamTricks = input.tricksTaken[p1] + input.tricksTaken[p2]

    // Handle nil bids (blind nil = ±200, regular nil = ±100)
    let nilBonus = 0
    for (const p of [p1, p2]) {
      if (input.bids[p] === 0) {
        const bonus = input.blindSeats[p] ? BLIND_NIL_BONUS : NIL_BONUS
        if (input.tricksTaken[p] === 0) {
          nilBonus += bonus
        } else {
          nilBonus -= bonus
        }
      }
    }

    const nonNilBid = (input.bids[p1] === 0 ? 0 : input.bids[p1]) + (input.bids[p2] === 0 ? 0 : input.bids[p2])
    const actualTeamBid = nonNilBid || teamBid

    if (teamTricks >= actualTeamBid) {
      const bags = teamTricks - actualTeamBid
      teamScores[team as 0 | 1] += actualTeamBid * 10 + bags
      teamBags[team as 0 | 1] += bags

      // Bag penalty
      if (teamBags[team as 0 | 1] >= BAG_PENALTY_THRESHOLD) {
        teamScores[team as 0 | 1] += BAG_PENALTY
        teamBags[team as 0 | 1] -= BAG_PENALTY_THRESHOLD
      }
    } else {
      teamScores[team as 0 | 1] -= actualTeamBid * 10
    }

    teamScores[team as 0 | 1] += nilBonus
  }

  return { teamScores, teamBags }
}
