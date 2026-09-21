import { defaultRng } from '../../protocol/rng.js';
import { createSpadesGame, getValidPlays, placeBid, playCard, } from './engine.js';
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
//# sourceMappingURL=index.js.map