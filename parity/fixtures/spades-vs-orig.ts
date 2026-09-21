/**
 * REFERENCE-ONLY vendored copy of the ZenithGrid VS spades engine.
 *
 * Source: zenith-grid/frontend/src/pages/games/components/games/spades/SpadesMultiplayer.tsx
 * (engine section only, lines 28-328). Verbatim apart from:
 * - `export` added so the differential test can drive it,
 * - card helpers imported from ../../src/utils/cards.js (identical shuffle/deal/sort),
 * - React/component code excluded.
 *
 * DO NOT EDIT: any behavior difference between this file and the original
 * is a test artifact bug, not a migration finding. New behavior belongs in
 * src/engines/spades/multiplayer.ts.
 */

import { createDeck, shuffleDeck, sortHand, type Card, type Suit } from '../../src/utils/cards.js'

export interface Play { player: number; card: Card }

export interface SpadesVsState {
  hands: Card[][]
  currentTrick: Play[]
  completedTricks: Play[][]
  bids: (number | null)[]
  tricksTaken: number[]
  teamScores: [number, number]   // [humans, AI]
  teamBags: [number, number]
  phase: 'bidding' | 'playing' | 'roundOver' | 'gameOver'
  currentPlayer: number
  leadPlayer: number
  spadesBroken: boolean
  roundNumber: number
  blindNilBids: boolean[]   // which players bid blind nil
  bidsSubmitted: boolean[]  // which human players have submitted bids
  message: string
}

// ── Constants ────────────────────────────────────────────────────────

export const WINNING_SCORE = 500
export const BAG_PENALTY_THRESHOLD = 10
export const BAG_PENALTY = -100
export const NIL_BONUS = 100
export const BLIND_NIL_BONUS = 200
const AI_DELAY = 800
const SEAT_NAMES = ['South', 'North', 'East', 'West']
const TEAM_NAMES = ['Humans', 'AI Team']

// ── Card helpers ─────────────────────────────────────────────────────

export function cardValue(card: Card): number {
  return card.rank === 1 ? 14 : card.rank
}

export function trickWinner(trick: Play[]): number {
  let best = trick[0]
  for (let i = 1; i < trick.length; i++) {
    const c = trick[i].card
    if (c.suit === 'spades' && best.card.suit !== 'spades') {
      best = trick[i]
    } else if (c.suit === best.card.suit && cardValue(c) > cardValue(best.card)) {
      best = trick[i]
    }
  }
  return best.player
}

// ── Engine ───────────────────────────────────────────────────────────

export function createVsSpadesGame(): SpadesVsState {
  return dealRound({
    hands: [[], [], [], []],
    currentTrick: [],
    completedTricks: [],
    bids: [null, null, null, null],
    tricksTaken: [0, 0, 0, 0],
    teamScores: [0, 0],
    teamBags: [0, 0],
    phase: 'bidding',
    currentPlayer: 0,
    leadPlayer: 0,
    spadesBroken: false,
    roundNumber: 0,
    blindNilBids: [false, false, false, false],
    bidsSubmitted: [false, false],
    message: '',
  })
}

export function dealRound(state: SpadesVsState): SpadesVsState {
  const deck = shuffleDeck(createDeck()).map(c => ({ ...c, faceUp: true }))
  const hands: Card[][] = [[], [], [], []]
  for (let i = 0; i < 52; i++) hands[i % 4].push(deck[i])
  for (let p = 0; p < 4; p++) hands[p] = sortHand(hands[p], true)

  return {
    ...state,
    hands,
    currentTrick: [],
    completedTricks: [],
    bids: [null, null, null, null],
    tricksTaken: [0, 0, 0, 0],
    phase: 'bidding',
    spadesBroken: false,
    blindNilBids: [false, false, false, false],
    bidsSubmitted: [false, false],
    currentPlayer: 0,
    message: 'Place your bid',
  }
}

export function aiBid(hand: Card[]): number {
  let bid = 0
  const spades = hand.filter(c => c.suit === 'spades')
  for (const s of spades) { if (cardValue(s) >= 12) bid++ }
  for (const c of hand) { if (c.suit !== 'spades' && c.rank === 1) bid++ }
  const suits: Suit[] = ['hearts', 'diamonds', 'clubs']
  for (const suit of suits) {
    const sc = hand.filter(c => c.suit === suit)
    if (sc.length >= 3 && sc.some(c => c.rank === 13)) bid++
  }
  if (spades.length >= 4) bid++
  return Math.max(1, Math.min(bid, 7))
}

export function submitBid(state: SpadesVsState, player: number, bid: number, blindNil?: boolean): SpadesVsState {
  if (state.phase !== 'bidding') return state
  if (player > 1) return state // only humans bid via this

  const bids = [...state.bids] as (number | null)[]
  bids[player] = bid
  const blindNilBids = [...state.blindNilBids]
  blindNilBids[player] = bid === 0 && !!blindNil
  const bidsSubmitted = [...state.bidsSubmitted]
  bidsSubmitted[player] = true

  // Check if both humans have bid
  if (bidsSubmitted[0] && bidsSubmitted[1]) {
    // AI bids
    bids[2] = aiBid(state.hands[2])
    bids[3] = aiBid(state.hands[3])

    const leadPlayer = (state.roundNumber) % 4

    return {
      ...state,
      bids: bids as number[],
      blindNilBids,
      bidsSubmitted,
      phase: 'playing',
      currentPlayer: leadPlayer,
      leadPlayer,
      message: `Bids placed. ${SEAT_NAMES[leadPlayer]} leads.`,
    }
  }

  return {
    ...state,
    bids,
    blindNilBids,
    bidsSubmitted,
    message: `Waiting for ${bidsSubmitted[0] ? SEAT_NAMES[1] : SEAT_NAMES[0]} to bid...`,
  }
}

export function isValidPlay(card: Card, hand: Card[], state: SpadesVsState): boolean {
  const isLeading = state.currentTrick.length === 0
  if (isLeading) {
    if (card.suit === 'spades' && !state.spadesBroken) {
      return !hand.some(c => c.suit !== 'spades')
    }
    return true
  }
  const leadSuit = state.currentTrick[0].card.suit
  const hasSuit = hand.some(c => c.suit === leadSuit)
  if (hasSuit) return card.suit === leadSuit
  return true
}

export function getValidPlays(state: SpadesVsState, player: number): number[] {
  if (state.phase !== 'playing' || state.currentPlayer !== player) return []
  const hand = state.hands[player]
  return hand.map((c, i) => isValidPlay(c, hand, state) ? i : -1).filter(i => i >= 0)
}

export function playCardInState(state: SpadesVsState, player: number, cardIndex: number): SpadesVsState {
  if (state.phase !== 'playing' || state.currentPlayer !== player) return state
  const hand = state.hands[player]
  const card = hand[cardIndex]
  if (!card || !isValidPlay(card, hand, state)) return state

  const newHands = state.hands.map(h => [...h])
  newHands[player].splice(cardIndex, 1)
  const newTrick = [...state.currentTrick, { player, card }]
  const spadesBroken = state.spadesBroken || card.suit === 'spades'

  const next: SpadesVsState = { ...state, hands: newHands, currentTrick: newTrick, spadesBroken }
  if (newTrick.length === 4) return completeTrick(next)
  return { ...next, currentPlayer: (player + 1) % 4 }
}

export function completeTrick(state: SpadesVsState): SpadesVsState {
  const winner = trickWinner(state.currentTrick)
  const tricksTaken = [...state.tricksTaken]
  tricksTaken[winner]++
  const completedTricks = [...state.completedTricks, state.currentTrick]

  if (completedTricks.length === 13) {
    return resolveRound({ ...state, currentTrick: [], completedTricks, tricksTaken })
  }

  return {
    ...state,
    currentTrick: [],
    completedTricks,
    tricksTaken,
    currentPlayer: winner,
    leadPlayer: winner,
    phase: 'playing',
    message: `${SEAT_NAMES[winner]} won the trick`,
  }
}

export function resolveRound(state: SpadesVsState): SpadesVsState {
  const teamScores: [number, number] = [...state.teamScores]
  const teamBags: [number, number] = [...state.teamBags]
  const bids = state.bids as number[]

  // Team 0 = players 0+1 (humans), Team 1 = players 2+3 (AI)
  for (let team = 0; team < 2; team++) {
    const p1 = team === 0 ? 0 : 2
    const p2 = team === 0 ? 1 : 3
    const teamBid = bids[p1] + bids[p2]
    const teamTricks = state.tricksTaken[p1] + state.tricksTaken[p2]

    let nilBonus = 0
    for (const p of [p1, p2]) {
      if (bids[p] === 0) {
        const bonus = state.blindNilBids[p] ? BLIND_NIL_BONUS : NIL_BONUS
        if (state.tricksTaken[p] === 0) nilBonus += bonus
        else nilBonus -= bonus
      }
    }

    const nonNilBid = (bids[p1] === 0 ? 0 : bids[p1]) + (bids[p2] === 0 ? 0 : bids[p2])
    const actualBid = nonNilBid || teamBid

    if (teamTricks >= actualBid) {
      const bags = teamTricks - actualBid
      teamScores[team as 0 | 1] += actualBid * 10 + bags
      teamBags[team as 0 | 1] += bags
      if (teamBags[team as 0 | 1] >= BAG_PENALTY_THRESHOLD) {
        teamScores[team as 0 | 1] += BAG_PENALTY
        teamBags[team as 0 | 1] -= BAG_PENALTY_THRESHOLD
      }
    } else {
      teamScores[team as 0 | 1] -= actualBid * 10
    }
    teamScores[team as 0 | 1] += nilBonus
  }

  const gameOver = teamScores[0] >= WINNING_SCORE || teamScores[1] >= WINNING_SCORE

  if (gameOver) {
    const humanWin = teamScores[0] > teamScores[1]
    return {
      ...state, teamScores, teamBags,
      phase: 'gameOver',
      message: humanWin ? 'Your team wins!' : 'AI team wins!',
    }
  }

  return {
    ...state, teamScores, teamBags,
    phase: 'roundOver',
    roundNumber: state.roundNumber + 1,
    message: `Round over! ${TEAM_NAMES[0]}: ${teamScores[0]} | ${TEAM_NAMES[1]}: ${teamScores[1]}`,
  }
}

export function nextRound(state: SpadesVsState): SpadesVsState {
  return dealRound(state)
}

export function aiChooseCard(hand: Card[], state: SpadesVsState): number {
  const isLeading = state.currentTrick.length === 0
  const valid = hand.map((c, i) => isValidPlay(c, hand, state) ? i : -1).filter(i => i >= 0)
  if (valid.length === 1) return valid[0]

  if (isLeading) {
    const nonSpades = valid.filter(i => hand[i].suit !== 'spades')
    const pool = nonSpades.length > 0 ? nonSpades : valid
    return pool.sort((a, b) => cardValue(hand[b]) - cardValue(hand[a]))[0]
  }

  const leadSuit = state.currentTrick[0].card.suit
  const following = valid.filter(i => hand[i].suit === leadSuit)
  if (following.length > 0) {
    const partnerIdx = (state.currentPlayer + 2) % 4
    const currentWinner = trickWinner([...state.currentTrick])
    if (currentWinner === partnerIdx) {
      return following.sort((a, b) => cardValue(hand[a]) - cardValue(hand[b]))[0]
    }
    return following.sort((a, b) => cardValue(hand[b]) - cardValue(hand[a]))[0]
  }

  const spades = valid.filter(i => hand[i].suit === 'spades')
  if (spades.length > 0) {
    const partnerIdx = (state.currentPlayer + 2) % 4
    const currentWinner = trickWinner([...state.currentTrick])
    if (currentWinner === partnerIdx) {
      const nonSpades = valid.filter(i => hand[i].suit !== 'spades')
      if (nonSpades.length > 0) return nonSpades.sort((a, b) => cardValue(hand[a]) - cardValue(hand[b]))[0]
    }
    return spades.sort((a, b) => cardValue(hand[a]) - cardValue(hand[b]))[0]
  }

  return valid.sort((a, b) => cardValue(hand[a]) - cardValue(hand[b]))[0]
}
