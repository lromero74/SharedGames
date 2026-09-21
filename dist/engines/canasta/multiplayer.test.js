/**
 * Tests for the canonical multi-seat canasta engine (VS mode).
 *
 * The ZenithGrid VS original shipped without tests; these pin the merged
 * behavior: human/AI team mapping (0+1 vs 2+3), draw/red-3 handling,
 * pile-pickup rules, meld validation, discard/go-out flow, round scoring,
 * and AI turns. A differential parity test in `parity/` holds the merge
 * against the vendored original over scripted rounds.
 */
import { describe, test, expect } from 'vitest';
import { mulberry32 } from '../../protocol/rng.js';
import { WINNING_SCORE, GOING_OUT_BONUS, NATURAL_CANASTA_BONUS, MIXED_CANASTA_BONUS, RED_3_BONUS, } from './engine.js';
import { AI_DELAY, SEAT_NAMES, VS_TEAM_NAMES, vsTeamOf, createVsCanastaGame, vsDrawFromStock, vsPickupDiscardPile, vsMeldCards, vsDiscard, vsGoOut, vsScoreRound, vsResolveRound, vsAiTurn, vsAiAttemptMelds, vsAiChooseDiscard, } from './multiplayer.js';
const C = (rank, suit = 'hearts') => ({ suit, rank, faceUp: true });
const RED3 = () => C(3, 'hearts');
const BLACK3 = () => C(3, 'clubs');
const mkMeld = (ranks, team, rank) => ({
    cards: ranks.map(r => C(r)),
    rank,
    team,
    isCanasta: ranks.length >= 7,
    isNatural: ranks.length >= 7 && !ranks.some(r => r === 0 || r === 2),
});
const mkState = (over) => ({
    hands: [[], [], [], []],
    teamMelds: [],
    stock: [],
    discardPile: [],
    currentPlayer: 0,
    phase: 'draw',
    teamScores: [0, 0],
    redThrees: [[], [], [], []],
    message: '',
    hasDrawn: false,
    selectedCards: [[], [], [], []],
    teamHasInitialMeld: [false, false],
    pileFrozen: false,
    roundNumber: 0,
    ...over,
});
/** Stock rigged so pops come out in listed order. */
const stockInDrawOrder = (...cards) => [...cards].reverse();
describe('teams and constants', () => {
    test('humans (0,1) share team 0, AI (2,3) share team 1', () => {
        expect([vsTeamOf(0), vsTeamOf(1), vsTeamOf(2), vsTeamOf(3)]).toEqual([0, 0, 1, 1]);
    });
    test('seat names, team names, AI delay', () => {
        expect(SEAT_NAMES).toEqual(['South', 'North', 'East', 'West']);
        expect(VS_TEAM_NAMES).toEqual(['Humans', 'AI Team']);
        expect(AI_DELAY).toBe(800);
    });
});
describe('createVsCanastaGame', () => {
    test('deals 11 per seat with no red 3s left in hands', () => {
        const s = createVsCanastaGame(undefined, mulberry32(11));
        for (const hand of s.hands) {
            expect(hand).toHaveLength(11);
            expect(hand.some(c => c.rank === 3 && (c.suit === 'hearts' || c.suit === 'diamonds'))).toBe(false);
        }
        expect(s.phase).toBe('draw');
        expect(s.currentPlayer).toBe(0);
        expect(s.teamScores).toEqual([0, 0]);
        expect(s.teamHasInitialMeld).toEqual([false, false]);
    });
    test('conserves all 108 cards and honors previous scores', () => {
        const s = createVsCanastaGame([1500, 800], mulberry32(11));
        const total = s.hands.flat().length +
            s.stock.length +
            s.discardPile.length +
            s.redThrees.flat().length;
        expect(total).toBe(108);
        expect(s.teamScores).toEqual([1500, 800]);
        expect(s.discardPile).toHaveLength(1);
    });
    test('same seed builds the same game', () => {
        const a = createVsCanastaGame(undefined, mulberry32(11));
        const b = createVsCanastaGame(undefined, mulberry32(11));
        expect(a).toEqual(b);
    });
});
describe('vsDrawFromStock', () => {
    test('draws 2 cards and moves to meld phase', () => {
        const s = mkState({
            hands: [[C(5), C(9)], [], [], []],
            stock: stockInDrawOrder(C(6, 'diamonds'), C(7, 'clubs')),
        });
        const n = vsDrawFromStock(s);
        expect(n.hands[0]).toHaveLength(4);
        expect(n.hands[0].map(c => c.rank)).toEqual([5, 6, 7, 9]);
        expect(n.phase).toBe('meld');
        expect(n.hasDrawn).toBe(true);
    });
    test('red 3s auto-play without counting toward the 2 draws', () => {
        const s = mkState({
            hands: [[C(5)], [], [], []],
            stock: stockInDrawOrder(RED3(), C(6, 'diamonds'), C(7, 'clubs')),
        });
        const n = vsDrawFromStock(s);
        expect(n.redThrees[0]).toHaveLength(1);
        expect(n.hands[0].map(c => c.rank)).toEqual([5, 6, 7]);
    });
    test('guards: already drawn, wrong phase, empty stock ends the round', () => {
        const drawn = mkState({ hasDrawn: true });
        expect(vsDrawFromStock(drawn)).toBe(drawn);
        const melding = mkState({ phase: 'meld', hasDrawn: true });
        expect(vsDrawFromStock(melding)).toBe(melding);
        const empty = mkState({ stock: [] });
        const over = vsDrawFromStock(empty);
        expect(over.phase).toBe('roundOver');
    });
});
describe('vsPickupDiscardPile', () => {
    const pairState = () => mkState({
        hands: [[C(7), C(7, 'diamonds')], [], [], []],
        discardPile: [C(9, 'clubs'), C(4, 'spades'), C(7, 'clubs')],
        teamHasInitialMeld: [true, false],
    });
    test('picks up with a natural pair and clears the pile', () => {
        const n = vsPickupDiscardPile(pairState(), 0, [0, 1]);
        expect(n.discardPile).toEqual([]);
        expect(n.phase).toBe('meld');
        expect(n.hasDrawn).toBe(true);
        expect(n.pileFrozen).toBe(false);
        // Pair + top card melded; rest of pile joins the hand.
        expect(n.teamMelds).toHaveLength(1);
        expect(n.teamMelds[0].team).toBe(0);
        expect(n.teamMelds[0].cards).toHaveLength(3);
        expect(n.hands[0].map(c => c.rank).sort()).toEqual([4, 9]);
    });
    test('guards: black 3 on top, wrong seat, frozen pile without a pair', () => {
        const black3 = mkState({
            hands: [[C(5), C(5, 'diamonds')], [], [], []],
            discardPile: [BLACK3()],
            teamHasInitialMeld: [true, false],
        });
        expect(vsPickupDiscardPile(black3, 0, [0, 1])).toBe(black3);
        const s = pairState();
        expect(vsPickupDiscardPile(s, 1, [0, 1])).toBe(s);
        const frozen = mkState({
            hands: [[C(7), C(9)], [], [], []],
            discardPile: [C(7, 'clubs')],
            pileFrozen: true,
            teamHasInitialMeld: [true, false],
        });
        expect(vsPickupDiscardPile(frozen, 0, [0, 1])).toBe(frozen);
    });
    test('initial meld requirement blocks a cheap pickup', () => {
        // 7s trio is worth 15 < 50 required at score 0.
        const s = mkState({
            hands: [[C(7), C(7, 'diamonds')], [], [], []],
            discardPile: [C(7, 'clubs')],
            teamHasInitialMeld: [false, false],
        });
        expect(vsPickupDiscardPile(s, 0, [0, 1])).toBe(s);
    });
    test('rich pickup satisfies the initial meld requirement', () => {
        // Aces trio is worth 60 >= 50.
        const s = mkState({
            hands: [[C(1), C(1, 'diamonds')], [], [], []],
            discardPile: [C(1, 'clubs')],
            teamHasInitialMeld: [false, false],
        });
        const n = vsPickupDiscardPile(s, 0, [0, 1]);
        expect(n.teamMelds).toHaveLength(1);
        expect(n.teamHasInitialMeld[0]).toBe(true);
    });
});
describe('vsMeldCards', () => {
    test('lays a new meld when it meets the initial requirement', () => {
        const s = mkState({
            phase: 'meld',
            hasDrawn: true,
            hands: [[C(1), C(1, 'diamonds'), C(1, 'clubs'), C(5)], [], [], []],
        });
        const n = vsMeldCards(s, 0, [0, 1, 2]);
        expect(n.teamMelds).toHaveLength(1);
        expect(n.teamMelds[0].rank).toBe(1);
        expect(n.hands[0]).toHaveLength(1);
        expect(n.teamHasInitialMeld[0]).toBe(true);
    });
    test('cheap melds are rejected before the initial meld', () => {
        const s = mkState({
            phase: 'meld',
            hasDrawn: true,
            hands: [[C(7), C(7, 'diamonds'), C(7, 'clubs')], [], [], []],
        });
        expect(vsMeldCards(s, 0, [0, 1, 2])).toBe(s);
    });
    test('adds cards to the team meld by index', () => {
        const s = mkState({
            phase: 'meld',
            hasDrawn: true,
            teamMelds: [mkMeld([9, 9, 9], 0, 9)],
            teamHasInitialMeld: [true, false],
            hands: [[C(9, 'spades'), C(5)], [], [], []],
        });
        const n = vsMeldCards(s, 0, [0], 0);
        expect(n.teamMelds[0].cards).toHaveLength(4);
        expect(n.hands[0]).toHaveLength(1);
    });
    test('cannot touch the other team meld, or act out of turn', () => {
        const s = mkState({
            phase: 'meld',
            hasDrawn: true,
            teamMelds: [mkMeld([9, 9, 9], 1, 9)],
            teamHasInitialMeld: [true, true],
            hands: [[C(9, 'spades')], [], [], []],
        });
        expect(vsMeldCards(s, 0, [0], 0)).toBe(s);
        expect(vsMeldCards(s, 1, [0], 0)).toBe(s);
        const drawing = { ...s, phase: 'draw' };
        expect(vsMeldCards(drawing, 0, [0], 0)).toBe(drawing);
    });
});
describe('vsDiscard / vsGoOut', () => {
    test('discard advances to the next seat and resets the draw', () => {
        const s = mkState({
            phase: 'meld',
            hasDrawn: true,
            hands: [[C(5), C(9)], [], [], []],
            discardPile: [C(4)],
        });
        const n = vsDiscard(s, 0, 0);
        expect(n.hands[0]).toHaveLength(1);
        expect(n.discardPile.map(c => c.rank)).toEqual([4, 5]);
        expect(n.currentPlayer).toBe(1);
        expect(n.phase).toBe('draw');
        expect(n.hasDrawn).toBe(false);
    });
    test('discarding wild freezes the pile', () => {
        const s = mkState({
            phase: 'meld',
            hasDrawn: true,
            hands: [[C(0, 'spades'), C(9)], [], [], []],
        });
        const n = vsDiscard(s, 0, 0);
        expect(n.pileFrozen).toBe(true);
    });
    test('emptying the hand with a canasta resolves the round', () => {
        const s = mkState({
            phase: 'meld',
            hasDrawn: true,
            teamMelds: [mkMeld([5, 5, 5, 5, 5, 5, 0], 0, 5)],
            teamHasInitialMeld: [true, false],
            hands: [[C(9)], [], [], []],
        });
        const n = vsDiscard(s, 0, 0);
        expect(n.phase).toBe('roundOver');
        // 7 mixed 5s (35) + mixed bonus (300) + going-out bonus (100).
        expect(n.teamScores[0]).toBe(80 + MIXED_CANASTA_BONUS + GOING_OUT_BONUS);
    });
    test('emptying the hand without a canasta just advances', () => {
        const s = mkState({
            phase: 'meld',
            hasDrawn: true,
            teamMelds: [mkMeld([9, 9, 9], 0, 9)],
            teamHasInitialMeld: [true, false],
            hands: [[C(5)], [], [], []],
            stock: [C(4), C(6)],
        });
        const n = vsDiscard(s, 0, 0);
        expect(n.phase).toBe('draw');
        expect(n.currentPlayer).toBe(1);
    });
    test('go out requires a canasta and an empty hand', () => {
        const noCanasta = mkState({ phase: 'meld', hasDrawn: true, hands: [[], [], [], []] });
        expect(vsGoOut(noCanasta, 0)).toBe(noCanasta);
        const full = mkState({
            phase: 'meld',
            hasDrawn: true,
            teamMelds: [mkMeld([5, 5, 5, 5, 5, 5, 0], 0, 5)],
            teamHasInitialMeld: [true, false],
            hands: [[C(9)], [], [], []],
        });
        expect(vsGoOut(full, 0)).toBe(full);
        const ready = mkState({
            phase: 'meld',
            hasDrawn: true,
            teamMelds: [mkMeld([5, 5, 5, 5, 5, 5, 0], 0, 5)],
            teamHasInitialMeld: [true, false],
            hands: [[], [], [], []],
        });
        const n = vsGoOut(ready, 0);
        expect(n.phase).toBe('roundOver');
        expect(n.teamScores[0]).toBe(GOING_OUT_BONUS + 80 + MIXED_CANASTA_BONUS);
    });
});
describe('vsScoreRound / vsResolveRound', () => {
    test('natural canasta pays the natural bonus; red 3s pay when melded', () => {
        const s = mkState({
            teamMelds: [mkMeld([1, 1, 1, 1, 1, 1, 1], 0, 1)],
            teamHasInitialMeld: [true, false],
            redThrees: [[RED3()], [], [RED3(), RED3()], []],
            hands: [[C(5)], [C(6)], [C(7)], [C(8)]],
        });
        const [t0, t1] = vsScoreRound(s);
        // 7 aces (140) + natural bonus (500) + red 3 (100) - hands 5+5 (10).
        expect(t0).toBe(140 + NATURAL_CANASTA_BONUS + RED_3_BONUS - 10);
        expect(t1).toBe(-2 * RED_3_BONUS - 15);
    });
    test('resolving adds the going-out bonus and ends the game at 5000', () => {
        const s = mkState({ teamScores: [WINNING_SCORE - 50, 0] });
        const n = vsResolveRound(s, 0);
        expect(n.phase).toBe('gameOver');
        expect(n.teamScores[0]).toBe(WINNING_SCORE - 50 + GOING_OUT_BONUS);
        expect(n.message).toContain('Your team wins!');
    });
    test('below the winning score the round just ends', () => {
        const n = vsResolveRound(mkState({}), 2);
        expect(n.phase).toBe('roundOver');
        expect(n.teamScores).toEqual([0, GOING_OUT_BONUS]);
    });
});
describe('AI', () => {
    test('human seats are untouched', () => {
        const s = mkState({ currentPlayer: 0 });
        expect(vsAiTurn(s)).toBe(s);
        const guest = mkState({ currentPlayer: 1 });
        expect(vsAiTurn(guest)).toBe(guest);
    });
    test('AI takes a full turn and passes play on', () => {
        const s = mkState({
            currentPlayer: 2,
            hands: [[], [], [C(5), C(9, 'diamonds'), C(4, 'clubs')], []],
            stock: stockInDrawOrder(C(6), C(7, 'diamonds')),
        });
        const n = vsAiTurn(s);
        expect(n.currentPlayer).toBe(3);
        expect(n.phase).toBe('draw');
        expect(n.hasDrawn).toBe(false);
    });
    test('AI extends the team meld with matching naturals', () => {
        const s = mkState({
            currentPlayer: 2,
            hasDrawn: true,
            phase: 'meld',
            teamMelds: [mkMeld([9, 9, 9], 1, 9)],
            teamHasInitialMeld: [false, true],
            hands: [[], [], [C(9, 'spades'), C(5)], []],
        });
        const n = vsAiAttemptMelds(s);
        expect(n.teamMelds[0].cards).toHaveLength(4);
        expect(n.hands[2]).toHaveLength(1);
    });
    test('AI discards the black 3 first', () => {
        const s = mkState({
            currentPlayer: 2,
            hands: [[], [], [C(9), BLACK3(), C(5)], []],
        });
        expect(vsAiChooseDiscard(s)).toBe(1);
    });
});
//# sourceMappingURL=multiplayer.test.js.map