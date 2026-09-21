import { defaultRng } from '../../protocol/rng.js';
import { createSpadesGame, getValidPlays, placeBid, playCard, } from './engine.js';
import { aiChooseRoomCard, aiRoomBid, createRoomGame, getRoomValidPlays, playRoomCard, submitRoomBid, } from './multiplayer.js';
export const gameId = 'spades';
export const rulesVersion = 1;
/** Seat reference for a spades seat index. */
export function seatRef(seat) {
    return `seat:${seat}`;
}
function parseSeat(ref) {
    const m = /^seat:([0-3])$/.exec(ref);
    return m ? Number(m[1]) : null;
}
export function createGame(rng = defaultRng, config) {
    return createSpadesGame(rng, config);
}
export function legalActions(state, playerRef) {
    // Sole human actor is seat 0; everyone else (AI, spectators) has no intents.
    if (parseSeat(playerRef) !== 0)
        return [];
    if (state.phase === 'bidding' && state.biddingPlayer === 0) {
        const actions = [];
        for (let bid = 0; bid <= 13; bid++) {
            actions.push({ type: 'bid', bid });
            if (bid === 0)
                actions.push({ type: 'bid', bid, blind: true });
        }
        return actions;
    }
    if (state.phase === 'playing' && state.currentPlayer === 0) {
        return getValidPlays(state).map(cardIndex => ({ type: 'play', cardIndex }));
    }
    return [];
}
export function applyAction(state, action, playerRef) {
    if (parseSeat(playerRef) !== 0)
        return state;
    if (action.type === 'bid' && state.phase === 'bidding') {
        return placeBid(state, action.bid, action.blind);
    }
    if (action.type === 'play' && state.phase === 'playing') {
        return playCard(state, action.cardIndex);
    }
    return state;
}
export function isGameOver(state) {
    return state.phase === 'gameOver';
}
const teamOfSeat = (seat) => (seat === 0 || seat === 2 ? 0 : 1);
export function buildMatchResult(state, appId, seats) {
    var _a;
    const [a, b] = state.teamScores;
    const placements = seats.map(s => {
        const seat = parseSeat(s.ref);
        const teamScore = seat === null ? 0 : state.teamScores[teamOfSeat(seat)];
        return { s, teamScore };
    });
    // Two teams only: winners place 1st, losers 2nd, ties share 1st.
    const best = Math.max(...placements.map(p => p.teamScore));
    const results = placements.map(({ s, teamScore }) => {
        const seat = parseSeat(s.ref);
        return {
            ref: s.ref,
            kind: s.kind,
            placement: teamScore === best ? 1 : 2,
            score: seat === null ? 0 : state.teamScores[teamOfSeat(seat)],
        };
    });
    return {
        gameId,
        rulesVersion,
        appId,
        seats: results,
        variantFlags: [...((_a = state.variants) !== null && _a !== void 0 ? _a : [])],
    };
}
export function sanitizeForGuest(state, playerRef) {
    const seat = parseSeat(playerRef);
    return {
        ...state,
        hands: state.hands.map((h, i) => (i === seat ? h : [])),
    };
}
export * from './engine.js';
export const spadesEngine = {
    gameId,
    rulesVersion,
    createGame,
    legalActions,
    isGameOver,
    buildMatchResult,
    sanitizeForGuest,
};
// ── Multi-seat room surface (Phase 3) ────────────────────────────────
// Same gameId, `roomRulesVersion`: action shapes match single-seat play but
// legality is per-seat — humans choose freely, AI seats expose exactly the
// host policy move that `HostRoom.runAiSeat` executes.
export const roomRulesVersion = 2;
/** The host policy move for an AI seat, or null when it has nothing to do. */
function roomPolicyAction(state, seat) {
    if (state.phase === 'bidding' && state.bids[seat] === null) {
        return { type: 'bid', bid: aiRoomBid(state.hands[seat]) };
    }
    if (state.phase === 'playing' && state.currentPlayer === seat) {
        return { type: 'play', cardIndex: aiChooseRoomCard(state.hands[seat], state) };
    }
    return null;
}
export function roomLegalActions(state, playerRef) {
    var _a;
    const seat = parseSeat(playerRef);
    if (seat === null)
        return [];
    if (!state.humanSeats.includes(seat)) {
        const policy = roomPolicyAction(state, seat);
        return policy ? [policy] : [];
    }
    if (state.phase === 'bidding' && state.bids[seat] === null) {
        const actions = [];
        for (let bid = 0; bid <= 13; bid++) {
            actions.push({ type: 'bid', bid });
            if (bid === 0 && ((_a = state.variants) !== null && _a !== void 0 ? _a : []).includes('blindNil')) {
                actions.push({ type: 'bid', bid, blind: true });
            }
        }
        return actions;
    }
    if (state.phase === 'playing' && state.currentPlayer === seat) {
        return getRoomValidPlays(state, seat).map(cardIndex => ({ type: 'play', cardIndex }));
    }
    return [];
}
export function applyRoomAction(state, action, playerRef) {
    const seat = parseSeat(playerRef);
    if (seat === null)
        return state;
    if (!state.humanSeats.includes(seat)) {
        // AI seats accept exactly their policy move (defense in depth: HostRoom
        // already limits AI seats to roomLegalActions, which is this same move).
        const policy = roomPolicyAction(state, seat);
        if (!policy || JSON.stringify(policy) !== JSON.stringify(action))
            return state;
    }
    if (action.type === 'bid' && state.phase === 'bidding') {
        return submitRoomBid(state, seat, action.bid, action.blind);
    }
    if (action.type === 'play' && state.phase === 'playing') {
        return playRoomCard(state, seat, action.cardIndex);
    }
    return state;
}
export function isRoomGameOver(state) {
    return state.phase === 'gameOver';
}
function roomTeamOfSeat(state, seat) {
    return state.teams[0].includes(seat) ? 0 : 1;
}
export function buildRoomMatchResult(state, appId, seats) {
    var _a;
    const best = Math.max(state.teamScores[0], state.teamScores[1]);
    const results = seats.map(s => {
        const seat = parseSeat(s.ref);
        const teamScore = seat === null ? 0 : state.teamScores[roomTeamOfSeat(state, seat)];
        return {
            ref: s.ref,
            kind: s.kind,
            placement: teamScore === best ? 1 : 2,
            score: teamScore,
        };
    });
    return {
        gameId,
        rulesVersion: roomRulesVersion,
        appId,
        seats: results,
        variantFlags: [...((_a = state.variants) !== null && _a !== void 0 ? _a : [])],
    };
}
export function sanitizeRoomForGuest(state, playerRef) {
    const seat = parseSeat(playerRef);
    return {
        ...state,
        hands: state.hands.map((h, i) => (i === seat ? h : [])),
    };
}
export const spadesRoomEngine = {
    gameId,
    rulesVersion: roomRulesVersion,
    createGame: (rng, config) => createRoomGame(rng, config),
    legalActions: roomLegalActions,
    isGameOver: isRoomGameOver,
    buildMatchResult: buildRoomMatchResult,
    sanitizeForGuest: sanitizeRoomForGuest,
};
export * from './multiplayer.js';
export * from './scoring.js';
//# sourceMappingURL=index.js.map