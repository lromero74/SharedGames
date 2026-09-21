/**
 * Spades engine — pure logic, no React.
 *
 * 4 players: 2v2 partnership (Human+North vs East+West).
 * Spades are always trump. Bidding + bag penalties.
 */
var _a;
import { createDeck, shuffleDeck, sortHand } from '../../utils/cards.js';
import { defaultRng } from '../../protocol/rng.js';
import { VARIANTS } from '../../protocol/types.js';
// ── Constants ────────────────────────────────────────────────────────
export const WINNING_SCORE = 500;
export const BAG_PENALTY_THRESHOLD = 10;
export const BAG_PENALTY = -100;
export const NIL_BONUS = 100;
export const BLIND_NIL_BONUS = 200;
export const PLAYER_NAMES = ['You', 'East', 'North', 'West'];
export const TEAM_NAMES = ['You & North', 'East & West'];
// ── Helpers ──────────────────────────────────────────────────────────
function cardValue(card) {
    return card.rank === 1 ? 14 : card.rank;
}
function trickWinner(trick) {
    let best = trick[0];
    for (let i = 1; i < trick.length; i++) {
        const c = trick[i].card;
        if (c.suit === 'spades' && best.card.suit !== 'spades') {
            best = trick[i];
        }
        else if (c.suit === best.card.suit && cardValue(c) > cardValue(best.card)) {
            best = trick[i];
        }
    }
    return best.player;
}
const KNOWN_FLAGS = new Set(((_a = VARIANTS.spades) !== null && _a !== void 0 ? _a : []).map(v => v.flag));
export function createSpadesGame(rng = defaultRng, config) {
    var _a;
    const variantFlags = (_a = config === null || config === void 0 ? void 0 : config.variantFlags) !== null && _a !== void 0 ? _a : ['blindNil'];
    for (const flag of variantFlags) {
        if (!KNOWN_FLAGS.has(flag)) {
            throw new Error(`Unknown spades variant flag: ${flag}`);
        }
    }
    return dealRound({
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
        biddingPlayer: 0,
        message: '',
        variants: [...variantFlags],
    }, rng);
}
function dealRound(state, rng) {
    const deck = shuffleDeck(createDeck(), rng).map(c => ({ ...c, faceUp: true }));
    const hands = [[], [], [], []];
    for (let i = 0; i < 52; i++) {
        hands[i % 4].push(deck[i]);
    }
    for (let p = 0; p < 4; p++) {
        hands[p] = sortHand(hands[p], true);
    }
    const next = {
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
        message: 'Your bid (0 = Nil)',
    };
    return next;
}
// ── Bidding ──────────────────────────────────────────────────────────
export function placeBid(state, bid, blindNil) {
    var _a;
    if (state.phase !== 'bidding')
        return state;
    if (state.biddingPlayer !== 0)
        return state;
    if (bid < 0 || bid > 13)
        return state;
    const bids = [...state.bids];
    bids[0] = bid;
    const bidTypes = [...state.bidTypes];
    const blindAllowed = ((_a = state.variants) !== null && _a !== void 0 ? _a : ['blindNil']).includes('blindNil');
    bidTypes[0] = bid === 0 && blindNil && blindAllowed ? 'blind' : 'regular';
    // AI bids
    for (let p = 1; p < 4; p++) {
        bids[p] = aiBid(state.hands[p]);
    }
    // Start playing — player 0 leads first round (dealer's left)
    const leadPlayer = (state.roundNumber * 1) % 4; // rotate lead each round
    const bidLabel = bid === 0 ? (bidTypes[0] === 'blind' ? 'Blind Nil' : 'Nil') : String(bid);
    let next = {
        ...state,
        bids: bids,
        bidTypes,
        phase: 'playing',
        currentPlayer: leadPlayer,
        leadPlayer,
        message: `Bids: You=${bidLabel}, East=${bids[1]}, North=${bids[2]}, West=${bids[3]}`,
    };
    // If AI leads, play their turns
    if (leadPlayer !== 0) {
        next = runAiTurns(next);
    }
    return next;
}
function aiBid(hand) {
    let bid = 0;
    // Count high spades
    const spades = hand.filter(c => c.suit === 'spades');
    for (const s of spades) {
        if (cardValue(s) >= 12)
            bid++; // Q, K, A of spades
    }
    // Count aces of other suits
    for (const c of hand) {
        if (c.suit !== 'spades' && c.rank === 1)
            bid++;
    }
    // Count kings with 3+ in suit
    const suits = ['hearts', 'diamonds', 'clubs'];
    for (const suit of suits) {
        const suitCards = hand.filter(c => c.suit === suit);
        if (suitCards.length >= 3 && suitCards.some(c => c.rank === 13))
            bid++;
    }
    // Add for length in spades
    if (spades.length >= 4)
        bid++;
    return Math.max(1, Math.min(bid, 7)); // minimum 1, max 7
}
// ── Playing ──────────────────────────────────────────────────────────
export function playCard(state, cardIndex) {
    if (state.phase !== 'playing' || state.currentPlayer !== 0)
        return state;
    const hand = state.hands[0];
    const card = hand[cardIndex];
    if (!card || !isValidPlay(card, hand, state))
        return state;
    const newHands = state.hands.map(h => [...h]);
    newHands[0].splice(cardIndex, 1);
    const newTrick = [...state.currentTrick, { player: 0, card }];
    const spadesBroken = state.spadesBroken || card.suit === 'spades';
    const next = {
        ...state,
        hands: newHands,
        currentTrick: newTrick,
        spadesBroken,
    };
    if (newTrick.length === 4) {
        return completeTrick(next);
    }
    next.currentPlayer = (next.currentPlayer + 1) % 4;
    return runAiTurns(next);
}
function isValidPlay(card, hand, state) {
    const isLeading = state.currentTrick.length === 0;
    if (isLeading) {
        // Can't lead spades until broken
        if (card.suit === 'spades' && !state.spadesBroken) {
            return !hand.some(c => c.suit !== 'spades');
        }
        return true;
    }
    // Must follow suit if able
    const leadSuit = state.currentTrick[0].card.suit;
    const hasSuit = hand.some(c => c.suit === leadSuit);
    if (hasSuit)
        return card.suit === leadSuit;
    return true;
}
export function getValidPlays(state) {
    if (state.phase !== 'playing' || state.currentPlayer !== 0)
        return [];
    const hand = state.hands[0];
    return hand.map((c, i) => isValidPlay(c, hand, state) ? i : -1).filter(i => i >= 0);
}
// ── AI ───────────────────────────────────────────────────────────────
function runAiTurns(state) {
    let current = state;
    while (current.currentPlayer !== 0 && current.phase === 'playing') {
        const hand = current.hands[current.currentPlayer];
        const card = aiChooseCard(hand, current);
        const newHands = current.hands.map(h => [...h]);
        newHands[current.currentPlayer] = newHands[current.currentPlayer].filter(c => !(c.rank === card.rank && c.suit === card.suit));
        const newTrick = [...current.currentTrick, { player: current.currentPlayer, card }];
        const spadesBroken = current.spadesBroken || card.suit === 'spades';
        current = {
            ...current,
            hands: newHands,
            currentTrick: newTrick,
            spadesBroken,
        };
        if (newTrick.length === 4) {
            current = completeTrick(current);
            if (current.phase !== 'playing')
                break;
            continue;
        }
        current.currentPlayer = (current.currentPlayer + 1) % 4;
    }
    if (current.phase === 'playing') {
        current.message = 'Your turn';
    }
    return current;
}
function aiChooseCard(hand, state) {
    const isLeading = state.currentTrick.length === 0;
    const valid = hand.filter(c => isValidPlay(c, hand, state));
    if (valid.length === 1)
        return valid[0];
    if (isLeading) {
        // Lead with non-spade, preferring aces/kings
        const nonSpades = valid.filter(c => c.suit !== 'spades');
        const pool = nonSpades.length > 0 ? nonSpades : valid;
        return pool.sort((a, b) => cardValue(b) - cardValue(a))[0];
    }
    const leadSuit = state.currentTrick[0].card.suit;
    const following = valid.filter(c => c.suit === leadSuit);
    if (following.length > 0) {
        // Try to play highest non-winning card or lowest winning
        const currentWinner = trickWinner([...state.currentTrick]);
        const partnerIdx = (state.currentPlayer + 2) % 4;
        const partnerWinning = currentWinner === partnerIdx;
        if (partnerWinning) {
            // Partner is winning — play lowest
            return following.sort((a, b) => cardValue(a) - cardValue(b))[0];
        }
        // Try to win with lowest winning card
        return following.sort((a, b) => cardValue(b) - cardValue(a))[0];
    }
    // Void in lead suit — trump with lowest spade if possible
    const spades = valid.filter(c => c.suit === 'spades');
    if (spades.length > 0) {
        // Check if partner winning
        const currentWinner = trickWinner([...state.currentTrick]);
        const partnerIdx = (state.currentPlayer + 2) % 4;
        if (currentWinner === partnerIdx) {
            // Don't trump partner — play lowest non-spade
            const nonSpades = valid.filter(c => c.suit !== 'spades');
            if (nonSpades.length > 0)
                return nonSpades.sort((a, b) => cardValue(a) - cardValue(b))[0];
        }
        return spades.sort((a, b) => cardValue(a) - cardValue(b))[0];
    }
    // No spades, can't follow — play lowest
    return valid.sort((a, b) => cardValue(a) - cardValue(b))[0];
}
// ── Trick & Round resolution ─────────────────────────────────────────
function completeTrick(state) {
    const winner = trickWinner(state.currentTrick);
    const tricksTaken = [...state.tricksTaken];
    tricksTaken[winner]++;
    const completedTricks = [...state.completedTricks, state.currentTrick];
    if (completedTricks.length === 13) {
        return resolveRound({ ...state, currentTrick: [], completedTricks, tricksTaken });
    }
    let next = {
        ...state,
        currentTrick: [],
        completedTricks,
        tricksTaken,
        currentPlayer: winner,
        leadPlayer: winner,
        phase: 'playing',
        message: winner === 0 ? 'You won the trick — lead next' : `${PLAYER_NAMES[winner]} won the trick`,
    };
    if (winner !== 0) {
        next = runAiTurns(next);
    }
    return next;
}
function resolveRound(state) {
    var _a;
    const teamScores = [...state.teamScores];
    const teamBags = [...state.teamBags];
    const bids = state.bids;
    for (let team = 0; team < 2; team++) {
        const p1 = team === 0 ? 0 : 1;
        const p2 = team === 0 ? 2 : 3;
        const teamBid = bids[p1] + bids[p2];
        const teamTricks = state.tricksTaken[p1] + state.tricksTaken[p2];
        // Handle nil bids (blind nil = ±200, regular nil = ±100)
        let nilBonus = 0;
        for (const p of [p1, p2]) {
            if (bids[p] === 0) {
                const bonus = ((_a = state.bidTypes) === null || _a === void 0 ? void 0 : _a[p]) === 'blind' ? BLIND_NIL_BONUS : NIL_BONUS;
                if (state.tricksTaken[p] === 0) {
                    nilBonus += bonus;
                }
                else {
                    nilBonus -= bonus;
                }
            }
        }
        const nonNilBid = (bids[p1] === 0 ? 0 : bids[p1]) + (bids[p2] === 0 ? 0 : bids[p2]);
        const actualTeamBid = nonNilBid || teamBid;
        if (teamTricks >= actualTeamBid) {
            const bags = teamTricks - actualTeamBid;
            teamScores[team] += actualTeamBid * 10 + bags;
            teamBags[team] += bags;
            // Bag penalty
            if (teamBags[team] >= BAG_PENALTY_THRESHOLD) {
                teamScores[team] += BAG_PENALTY;
                teamBags[team] -= BAG_PENALTY_THRESHOLD;
            }
        }
        else {
            teamScores[team] -= actualTeamBid * 10;
        }
        teamScores[team] += nilBonus;
    }
    // Check game over
    const gameOver = teamScores[0] >= WINNING_SCORE || teamScores[1] >= WINNING_SCORE;
    if (gameOver) {
        const humanWin = teamScores[0] > teamScores[1];
        return {
            ...state,
            teamScores,
            teamBags,
            phase: 'gameOver',
            message: humanWin ? 'Your team wins!' : 'Opponents win!',
        };
    }
    return {
        ...state,
        teamScores,
        teamBags,
        phase: 'roundOver',
        roundNumber: state.roundNumber + 1,
        message: `Round over! Scores: ${TEAM_NAMES[0]} ${teamScores[0]} | ${TEAM_NAMES[1]} ${teamScores[1]}`,
    };
}
export function nextRound(state, rng = defaultRng) {
    return dealRound(state, rng);
}
//# sourceMappingURL=engine.js.map