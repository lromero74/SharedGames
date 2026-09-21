/**
 * Spades multi-seat engine — the canonical merge of ZenithGrid's two spades
 * implementations for hosted (and local 2-human) partnership play.
 *
 * Lineage:
 * - Trick, bid, validity, and AI heuristics come from the single-seat engine
 *   (`engine.ts`) and are reused, not re-implemented: `aiBid` (identical in
 *   both originals), `aiChooseCardIndex`, `isValidPlay`, `trickWinner`.
 * - The per-seat turn flow (any-order human bidding, explicit-seat play, no
 *   embedded AI turns) comes from the VS multiplayer original
 *   (`parity/fixtures/spades-vs-orig.ts`), generalized: human seats and team
 *   pairing are configuration, not hardcodes.
 * - Scoring flows through the shared scorer (`scoring.ts`).
 *
 * Two deliberate behavior fixes vs the VS original (both pinned by tests):
 * 1. AI partner awareness keys off the configured `teams` instead of the
 *    hardcoded `(current+2)%4` — which named the wrong seat for the VS
 *    pairing [[0,1],[2,3]] and wasted trumps on a winning partner.
 * 2. Blind-nil bids are honored only when the `blindNil` variant flag is
 *    active (the VS original always allowed them).
 *
 * The host drives AI seats through the room surface (`roomLegalActions` in
 * `index.ts` returns exactly the policy action for AI seats, which is what
 * `HostRoom.runAiSeat` executes). The engine itself accepts bids/plays for
 * any seat — seat policy lives in the surface, mechanics live here.
 */
import { createDeck, shuffleDeck, sortHand } from '../../utils/cards.js';
import { defaultRng } from '../../protocol/rng.js';
import { aiBid, aiChooseCardIndex, assertKnownSpadesVariants, isValidPlay, trickWinner, WINNING_SCORE, } from './engine.js';
import { scoreSpadesRound } from './scoring.js';
export { aiBid as aiRoomBid };
const DEFAULT_HUMAN_SEATS = [0, 1];
const DEFAULT_TEAMS = [[0, 1], [2, 3]];
function checkRoomConfig(humanSeats, teams) {
    const HumansOk = humanSeats.length >= 1 &&
        humanSeats.length <= 3 &&
        new Set(humanSeats).size === humanSeats.length &&
        humanSeats.every(s => Number.isInteger(s) && s >= 0 && s <= 3);
    if (!HumansOk)
        throw new Error(`Invalid spades room humanSeats: [${humanSeats}]`);
    const flat = [...teams[0], ...teams[1]].sort((a, b) => a - b);
    if (flat.join(',') !== '0,1,2,3')
        throw new Error(`Invalid spades room teams: ${JSON.stringify(teams)}`);
}
export function createRoomGame(rng = defaultRng, config) {
    var _a, _b, _c;
    const variantFlags = (_a = config === null || config === void 0 ? void 0 : config.variantFlags) !== null && _a !== void 0 ? _a : ['blindNil'];
    assertKnownSpadesVariants(variantFlags);
    const humanSeats = (_b = config === null || config === void 0 ? void 0 : config.humanSeats) !== null && _b !== void 0 ? _b : DEFAULT_HUMAN_SEATS;
    const teams = (_c = config === null || config === void 0 ? void 0 : config.teams) !== null && _c !== void 0 ? _c : DEFAULT_TEAMS.map(t => [...t]);
    checkRoomConfig(humanSeats, teams);
    return dealRoomRound({
        hands: [[], [], [], []],
        currentTrick: [],
        completedTricks: [],
        bids: [null, null, null, null],
        bidTypes: ['regular', 'regular', 'regular', 'regular'],
        tricksTaken: [0, 0, 0, 0],
        teamScores: [0, 0],
        teamBags: [0, 0],
        phase: 'bidding',
        currentPlayer: 0,
        leadPlayer: 0,
        spadesBroken: false,
        roundNumber: 0,
        biddingPlayer: 0, // unused: room bidding is any-order (see submitRoomBid)
        message: '',
        variants: [...variantFlags],
        humanSeats: [...humanSeats],
        teams,
    }, rng);
}
function dealRoomRound(state, rng) {
    const deck = shuffleDeck(createDeck(), rng).map(c => ({ ...c, faceUp: true }));
    const hands = [[], [], [], []];
    for (let i = 0; i < 52; i++) {
        hands[i % 4].push(deck[i]);
    }
    for (let p = 0; p < 4; p++) {
        hands[p] = sortHand(hands[p], true);
    }
    return {
        ...state,
        hands,
        currentTrick: [],
        completedTricks: [],
        bids: [null, null, null, null],
        bidTypes: ['regular', 'regular', 'regular', 'regular'],
        tricksTaken: [0, 0, 0, 0],
        phase: 'bidding',
        spadesBroken: false,
        biddingPlayer: 0,
        currentPlayer: 0,
        message: 'Place your bids',
    };
}
/** Seat bid. Any seat may bid in any order (humans via intents, AI via host). */
export function submitRoomBid(state, player, bid, blindNil) {
    var _a;
    if (state.phase !== 'bidding')
        return state;
    if (!Number.isInteger(player) || player < 0 || player > 3)
        return state;
    if (state.bids[player] !== null)
        return state;
    if (bid < 0 || bid > 13)
        return state;
    const bids = [...state.bids];
    bids[player] = bid;
    const bidTypes = [...state.bidTypes];
    const blindAllowed = ((_a = state.variants) !== null && _a !== void 0 ? _a : []).includes('blindNil');
    bidTypes[player] = bid === 0 && blindNil && blindAllowed ? 'blind' : 'regular';
    if (bids.every(b => b !== null)) {
        const leadPlayer = state.roundNumber % 4; // rotate lead each round
        return {
            ...state,
            bids: bids,
            bidTypes,
            phase: 'playing',
            currentPlayer: leadPlayer,
            leadPlayer,
            message: `Bids: ${bids.map((b, i) => `S${i}=${b}`).join(', ')}. Seat ${leadPlayer} leads.`,
        };
    }
    return {
        ...state,
        bids,
        bidTypes,
        message: `Waiting for bids: ${bids.map((b, i) => (b === null ? `S${i}` : null)).filter(Boolean).join(', ')}`,
    };
}
export function getRoomValidPlays(state, player) {
    if (state.phase !== 'playing' || state.currentPlayer !== player)
        return [];
    const hand = state.hands[player];
    return hand.map((c, i) => (isValidPlay(c, hand, state) ? i : -1)).filter(i => i >= 0);
}
/** Seat play. No embedded AI: the host advances AI seats explicitly. */
export function playRoomCard(state, player, cardIndex) {
    if (state.phase !== 'playing' || state.currentPlayer !== player)
        return state;
    const hand = state.hands[player];
    const card = hand[cardIndex];
    if (!card || !isValidPlay(card, hand, state))
        return state;
    const newHands = state.hands.map(h => [...h]);
    newHands[player].splice(cardIndex, 1);
    const newTrick = [...state.currentTrick, { player, card }];
    const spadesBroken = state.spadesBroken || card.suit === 'spades';
    const next = { ...state, hands: newHands, currentTrick: newTrick, spadesBroken };
    if (newTrick.length === 4)
        return completeRoomTrick(next);
    return { ...next, currentPlayer: (player + 1) % 4 };
}
function completeRoomTrick(state) {
    const winner = trickWinner(state.currentTrick);
    const tricksTaken = [...state.tricksTaken];
    tricksTaken[winner]++;
    const completedTricks = [...state.completedTricks, state.currentTrick];
    if (completedTricks.length === 13) {
        return resolveRoomRound({ ...state, currentTrick: [], completedTricks, tricksTaken });
    }
    return {
        ...state,
        currentTrick: [],
        completedTricks,
        tricksTaken,
        currentPlayer: winner,
        leadPlayer: winner,
        phase: 'playing',
        message: `Seat ${winner} won the trick`,
    };
}
function resolveRoomRound(state) {
    const { teamScores, teamBags } = scoreSpadesRound({
        bids: state.bids,
        blindSeats: state.bidTypes.map(t => t === 'blind'),
        tricksTaken: state.tricksTaken,
        teams: state.teams,
        teamScores: state.teamScores,
        teamBags: state.teamBags,
    });
    const gameOver = teamScores[0] >= WINNING_SCORE || teamScores[1] >= WINNING_SCORE;
    if (gameOver) {
        const winner = teamScores[0] > teamScores[1] ? 0 : 1;
        return {
            ...state,
            teamScores,
            teamBags,
            phase: 'gameOver',
            message: `Team ${winner + 1} wins!`,
        };
    }
    return {
        ...state,
        teamScores,
        teamBags,
        phase: 'roundOver',
        roundNumber: state.roundNumber + 1,
        message: `Round over! Team 1: ${teamScores[0]} | Team 2: ${teamScores[1]}`,
    };
}
export function nextRoomRound(state, rng = defaultRng) {
    return dealRoomRound(state, rng);
}
/**
 * AI card choice keyed off the room's configured teams. The VS original passed
 * `(current+2)%4` as the partner — correct only for cross-partner pairings —
 * so with [[0,1],[2,3]] it read the wrong seat and trumped winning partners.
 */
export function aiChooseRoomCard(hand, state) {
    const team = state.teams[0].includes(state.currentPlayer) ? state.teams[0] : state.teams[1];
    const partner = team[0] === state.currentPlayer ? team[1] : team[0];
    return aiChooseCardIndex(hand, state, partner);
}
//# sourceMappingURL=multiplayer.js.map