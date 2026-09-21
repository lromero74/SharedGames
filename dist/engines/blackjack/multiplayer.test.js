/**
 * Tests for the canonical multi-seat blackjack engine (VS mode).
 *
 * The ZenithGrid VS original shipped without tests; these pin the merged
 * behavior: 2-seat betting/deal/turn/dealer/payout flow, per-seat guards,
 * blackjack and split-bonus settlement, game-over/winner rules, and
 * seeded determinism (deal order is identical to the original, so a
 * differential parity test in parity/ can hold both in lockstep).
 */
import { describe, test, expect } from 'vitest';
import { mulberry32 } from '../../protocol/rng.js';
import { createVsGame, vsPlaceBet, vsBothBetsPlaced, vsDeal, vsHit, vsStand, vsDoubleDown, vsSplit, vsDealerStep, vsDealerMustHit, vsResolvePayout, vsNewRound, vsIsGameOver, vsGetWinner, vsCanSplit, vsCanDoubleDown, SHOE_DECKS, STARTING_CHIPS, } from './multiplayer.js';
const C = (rank, suit = 'hearts', faceUp = true) => ({ suit, rank, faceUp });
const handOf = (ranks, bet = 10, extra = {}) => ({
    cards: ranks.map(r => C(r)),
    bet,
    stood: false,
    doubled: false,
    result: '',
    ...extra,
});
const mkPlayer = (name, hands, chips = STARTING_CHIPS, bet = 10) => ({
    id: name === 'Host' ? 1 : 2,
    name,
    hands,
    activeHandIndex: 0,
    chips,
    currentBet: bet,
    finished: false,
});
const mkState = (over) => ({
    shoe: [],
    players: [mkPlayer('Host', []), mkPlayer('Guest', [])],
    dealerHand: [],
    dealerChips: STARTING_CHIPS * 5,
    activePlayerIndex: 0,
    phase: 'playerTurn',
    difficulty: 'easy',
    message: '',
    betsPlaced: [true, true],
    roundNumber: 1,
    ...over,
});
/**
 * Shoe rigged so pops come out in listed order (drawCard pops from the
 * end). Padded past the reshuffle threshold so `ensureShoe` keeps it.
 */
const riggedShoe = (...ranks) => [
    ...Array.from({ length: 80 }, () => C(2, 'clubs', false)),
    ...ranks.reverse().map(r => C(r, 'spades', false)),
];
describe('createVsGame', () => {
    test('seats two players with full shoe in betting phase', () => {
        const s = createVsGame('easy', 1, 'Host', 2, 'Guest', mulberry32(7));
        expect(s.players.map(p => p.name)).toEqual(['Host', 'Guest']);
        expect(s.shoe).toHaveLength(SHOE_DECKS * 52);
        expect(s.phase).toBe('betting');
        expect(s.roundNumber).toBe(1);
        expect(s.betsPlaced).toEqual([false, false]);
        expect(s.dealerChips).toBe(STARTING_CHIPS * 5);
        expect(s.players[0].chips).toBe(STARTING_CHIPS);
    });
    test('same seed deals the same shoe', () => {
        const a = createVsGame('easy', 1, 'Host', 2, 'Guest', mulberry32(7));
        const b = createVsGame('easy', 1, 'Host', 2, 'Guest', mulberry32(7));
        expect(a.shoe).toEqual(b.shoe);
    });
});
describe('vsPlaceBet / vsBothBetsPlaced', () => {
    const betting = () => createVsGame('easy', 1, 'Host', 2, 'Guest', mulberry32(7));
    test('records bet and flags the seat', () => {
        const s = vsPlaceBet(betting(), 0, 50);
        expect(s.players[0].currentBet).toBe(50);
        expect(s.betsPlaced).toEqual([true, false]);
        expect(vsBothBetsPlaced(s)).toBe(false);
        expect(s.message).toBe('Waiting for Guest to bet...');
    });
    test('both bets ready announces the deal', () => {
        let s = vsPlaceBet(betting(), 1, 25);
        s = vsPlaceBet(s, 0, 25);
        expect(vsBothBetsPlaced(s)).toBe(true);
        expect(s.message).toBe('Dealing...');
    });
    test('guards: wrong phase, bad seat, double bet, over chips', () => {
        const s = betting();
        const wrongPhase = { ...s, phase: 'playerTurn' };
        expect(vsPlaceBet(wrongPhase, 0, 10)).toBe(wrongPhase);
        expect(vsPlaceBet(s, 2, 10)).toBe(s);
        expect(vsPlaceBet(s, -1, 10)).toBe(s);
        const once = vsPlaceBet(s, 0, 10);
        expect(vsPlaceBet(once, 0, 10)).toBe(once);
        expect(vsPlaceBet(s, 0, STARTING_CHIPS + 1)).toBe(s);
    });
});
describe('vsDeal', () => {
    test('deal order is round-robin with dealer hole face-down', () => {
        // Pops (in order): H1,G1,D1,H2,G2,D2(hole)
        const shoe = riggedShoe(5, 6, 13, 7, 8, 9);
        let s = createVsGame('easy', 1, 'Host', 2, 'Guest', mulberry32(7));
        s = vsPlaceBet(vsPlaceBet({ ...s, shoe }, 0, 10), 1, 10);
        const d = vsDeal(s);
        expect(d.players[0].hands[0].cards.map(c => c.rank)).toEqual([5, 7]);
        expect(d.players[1].hands[0].cards.map(c => c.rank)).toEqual([6, 8]);
        expect(d.dealerHand.map(c => c.rank)).toEqual([13, 9]);
        expect(d.dealerHand[1].faceUp).toBe(false);
        expect(d.phase).toBe('playerTurn');
        expect(d.activePlayerIndex).toBe(0);
    });
    test('dealer blackjack skips to payout, player blackjack pushes', () => {
        // Dealer: K + A. Host: 5+6. Guest: A+K (blackjack -> push).
        const shoe = riggedShoe(5, 1, 13, 6, 13, 1);
        let s = createVsGame('easy', 1, 'Host', 2, 'Guest', mulberry32(7));
        s = vsPlaceBet(vsPlaceBet({ ...s, shoe }, 0, 10), 1, 10);
        const d = vsDeal(s);
        expect(d.phase).toBe('payout');
        expect(d.dealerHand.every(c => c.faceUp)).toBe(true);
        expect(d.players[0].hands[0].result).toBe('lose');
        expect(d.players[0].chips).toBe(STARTING_CHIPS - 10);
        expect(d.players[1].hands[0].result).toBe('push');
        expect(d.players[1].chips).toBe(STARTING_CHIPS);
    });
    test('player blackjack auto-stands and passes to the other seat', () => {
        // Host: A+K. Guest: 5+6. Dealer: 9+7 (no blackjack).
        const shoe = riggedShoe(1, 5, 9, 13, 6, 7);
        let s = createVsGame('easy', 1, 'Host', 2, 'Guest', mulberry32(7));
        s = vsPlaceBet(vsPlaceBet({ ...s, shoe }, 0, 10), 1, 10);
        const d = vsDeal(s);
        expect(d.phase).toBe('playerTurn');
        expect(d.players[0].finished).toBe(true);
        expect(d.players[0].hands[0].result).toBe('blackjack');
        expect(d.activePlayerIndex).toBe(1);
    });
    test('no deal outside betting or before both bets', () => {
        const s = createVsGame('easy', 1, 'Host', 2, 'Guest', mulberry32(7));
        expect(vsDeal(s)).toBe(s);
        const one = vsPlaceBet(s, 0, 10);
        expect(vsDeal(one)).toBe(one);
    });
});
describe('vsHit / vsStand', () => {
    test('bust advances to the next seat', () => {
        const s = mkState({
            players: [mkPlayer('Host', [handOf([10, 13])]), mkPlayer('Guest', [handOf([9, 7])])],
            shoe: riggedShoe(5),
        });
        const n = vsHit(s);
        expect(n.players[0].finished).toBe(true);
        expect(n.activePlayerIndex).toBe(1);
    });
    test('hitting 21 advances with a 21 message', () => {
        const s = mkState({
            players: [mkPlayer('Host', [handOf([13, 12])]), mkPlayer('Guest', [handOf([9, 7])])],
            shoe: riggedShoe(1),
        });
        const n = vsHit(s);
        expect(n.players[0].finished).toBe(true);
        expect(n.activePlayerIndex).toBe(1);
    });
    test('ordinary hit stays on the same hand with the total', () => {
        const s = mkState({
            players: [mkPlayer('Host', [handOf([5, 6])]), mkPlayer('Guest', [handOf([9, 7])])],
            shoe: riggedShoe(4),
        });
        const n = vsHit(s);
        expect(n.players[0].hands[0].cards).toHaveLength(3);
        expect(n.activePlayerIndex).toBe(0);
        expect(n.message).toBe('Host: 15');
    });
    test('stand moves to the next seat, then to the dealer', () => {
        const s = mkState({
            players: [mkPlayer('Host', [handOf([10, 7])]), mkPlayer('Guest', [handOf([9, 7])])],
            dealerHand: [C(10), C(6, 'spades', false)],
        });
        const afterHost = vsStand(s);
        expect(afterHost.activePlayerIndex).toBe(1);
        expect(afterHost.players[0].finished).toBe(true);
        const afterGuest = vsStand({ ...afterHost, activePlayerIndex: 1 });
        expect(afterGuest.phase).toBe('dealerTurn');
        expect(afterGuest.dealerHand.every(c => c.faceUp)).toBe(true);
    });
    test('all bust skips the dealer draw', () => {
        const s = mkState({
            players: [mkPlayer('Host', [handOf([10, 13, 5], 10, { stood: true })]),
                mkPlayer('Guest', [handOf([9, 7, 8], 10, { stood: true })])],
            dealerHand: [C(10), C(6, 'spades', false)],
        });
        const n = vsStand({ ...s, activePlayerIndex: 1 });
        expect(n.phase).toBe('payout');
        expect(n.players[0].hands[0].result).toBe('bust');
    });
});
describe('vsDoubleDown / vsSplit', () => {
    test('double down doubles the bet, draws one, and stands', () => {
        const s = mkState({
            players: [mkPlayer('Host', [handOf([9, 2])]), mkPlayer('Guest', [handOf([9, 7])])],
            shoe: riggedShoe(10),
        });
        const n = vsDoubleDown(s);
        expect(n.players[0].hands[0].bet).toBe(20);
        expect(n.players[0].hands[0].doubled).toBe(true);
        expect(n.players[0].hands[0].cards).toHaveLength(3);
        expect(n.activePlayerIndex).toBe(1);
    });
    test('double down guards: not two cards, cannot afford', () => {
        const three = mkState({ players: [mkPlayer('Host', [handOf([2, 3, 4])]), mkPlayer('Guest', [handOf([9, 7])])] });
        expect(vsDoubleDown(three)).toBe(three);
        const broke = mkState({ players: [mkPlayer('Host', [handOf([9, 2])], 5, 10), mkPlayer('Guest', [handOf([9, 7])])] });
        expect(vsDoubleDown(broke)).toBe(broke);
    });
    test('split deals two fresh hands and stays on the first', () => {
        const s = mkState({
            players: [mkPlayer('Host', [handOf([8, 8])]), mkPlayer('Guest', [handOf([9, 7])])],
            shoe: riggedShoe(5, 13),
        });
        expect(vsCanSplit(s)).toBe(true);
        const n = vsSplit(s);
        expect(n.players[0].hands).toHaveLength(2);
        expect(n.players[0].hands[0].cards.map(c => c.rank)).toEqual([8, 5]);
        expect(n.players[0].hands[1].cards.map(c => c.rank)).toEqual([8, 13]);
        expect(n.activePlayerIndex).toBe(0);
    });
    test('split guards: rank mismatch, funds, four-hand cap', () => {
        const mismatch = mkState({ players: [mkPlayer('Host', [handOf([8, 9])]), mkPlayer('Guest', [handOf([9, 7])])] });
        expect(vsCanSplit(mismatch)).toBe(false);
        expect(vsSplit(mismatch)).toBe(mismatch);
        const broke = mkState({ players: [mkPlayer('Host', [handOf([8, 8])], 5, 10), mkPlayer('Guest', [handOf([9, 7])])] });
        expect(vsSplit(broke)).toBe(broke);
        const four = mkState({
            players: [mkPlayer('Host', [handOf([8, 8]), handOf([8, 8]), handOf([8, 8]), handOf([8, 8])]),
                mkPlayer('Guest', [handOf([9, 7])])],
        });
        expect(vsSplit(four)).toBe(four);
    });
    test('standing a split hand advances within the same seat', () => {
        const s = mkState({
            players: [mkPlayer('Host', [handOf([8, 5]), handOf([8, 13])]), mkPlayer('Guest', [handOf([9, 7])])],
        });
        const n = vsStand(s);
        expect(n.players[0].finished).toBe(false);
        expect(n.players[0].activeHandIndex).toBe(1);
        expect(n.activePlayerIndex).toBe(0);
    });
});
describe('vsDealerStep / vsDealerMustHit', () => {
    test('dealer hits below 17 and resolves on stand', () => {
        const s = mkState({
            phase: 'dealerTurn',
            dealerHand: [C(10), C(6)],
            players: [mkPlayer('Host', [handOf([10, 7], 10, { stood: true })]),
                mkPlayer('Guest', [handOf([9, 7], 10, { stood: true })])],
            shoe: riggedShoe(5),
        });
        expect(vsDealerMustHit(s)).toBe(true);
        const drew = vsDealerStep(s);
        expect(drew.dealerHand).toHaveLength(3);
        expect(drew.phase).toBe('dealerTurn');
        expect(vsDealerMustHit(drew)).toBe(false);
        const done = vsDealerStep(drew);
        expect(done.phase).toBe('payout');
    });
    test('soft 17 hits only on hard difficulty', () => {
        const soft17 = mkState({ phase: 'dealerTurn', dealerHand: [C(1), C(6)] });
        expect(vsDealerMustHit(soft17)).toBe(false);
        expect(vsDealerMustHit({ ...soft17, difficulty: 'hard' })).toBe(true);
    });
});
describe('vsResolvePayout', () => {
    const settled = (hostRanks, guestRanks, dealerRanks, bet = 10) => mkState({
        phase: 'dealerTurn',
        players: [mkPlayer('Host', [handOf(hostRanks, bet)]), mkPlayer('Guest', [handOf(guestRanks, bet)])],
        dealerHand: dealerRanks.map(r => C(r)),
    });
    test('natural blackjack pays 3:2, busts lose, higher totals win', () => {
        // Dealer 17. Host BJ (+15), guest busts 25 (-10).
        const s = settled([1, 13], [10, 9, 6], [10, 7]);
        const n = vsResolvePayout({
            ...s,
            players: [
                { ...s.players[0], hands: [{ ...s.players[0].hands[0], stood: true, result: 'blackjack' }] },
                s.players[1],
            ],
        });
        expect(n.phase).toBe('payout');
        expect(n.players[0].chips).toBe(STARTING_CHIPS + 15);
        expect(n.players[0].hands[0].result).toBe('blackjack');
        expect(n.players[1].hands[0].result).toBe('bust');
        expect(n.players[1].chips).toBe(STARTING_CHIPS - 10);
        expect(n.dealerChips).toBe(STARTING_CHIPS * 5 - 5);
    });
    test('dealer bust pays every standing hand, pushes tie', () => {
        const n = vsResolvePayout(settled([10, 7], [10, 7], [10, 6, 9]));
        expect(n.players[0].hands[0].result).toBe('win');
        expect(n.players[0].chips).toBe(STARTING_CHIPS + 10);
        expect(n.players[1].hands[0].result).toBe('win');
    });
    test('lower total loses, equal total pushes', () => {
        const n = vsResolvePayout(settled([10, 6], [10, 7], [10, 7]));
        expect(n.players[0].hands[0].result).toBe('lose');
        expect(n.players[0].chips).toBe(STARTING_CHIPS - 10);
        expect(n.players[1].hands[0].result).toBe('push');
        expect(n.players[1].chips).toBe(STARTING_CHIPS);
    });
    test('split bonus pays +100 when every split hand wins', () => {
        const s = settled([10, 7], [10, 7], [10, 6, 9]);
        const guest = {
            ...s.players[1],
            hands: [handOf([10, 7]), handOf([9, 8])],
        };
        const n = vsResolvePayout({ ...s, players: [s.players[0], guest] });
        // Guest: two +10 wins and the +100 split bonus.
        expect(n.players[1].chips).toBe(STARTING_CHIPS + 120);
        // Note: like the original, the bonus lands in chips only — the payout
        // message is built from per-hand results, which have no bonus slot.
    });
});
describe('vsNewRound / vsIsGameOver / vsGetWinner', () => {
    test('new round clears hands, resets bets, bumps the counter', () => {
        const s = mkState({
            phase: 'payout',
            roundNumber: 3,
            players: [mkPlayer('Host', [handOf([10, 7])], 1010), mkPlayer('Guest', [handOf([9, 9])], 990)],
            dealerHand: [C(10), C(7)],
        });
        const n = vsNewRound(s);
        expect(n.phase).toBe('betting');
        expect(n.roundNumber).toBe(4);
        expect(n.betsPlaced).toEqual([false, false]);
        expect(n.players[0].hands).toEqual([]);
        expect(n.players[0].chips).toBe(1010);
        expect(n.dealerHand).toEqual([]);
        expect(n.message).toBe('Place your bets');
    });
    test('game over when a seat or the dealer is broke', () => {
        const base = mkState({ phase: 'payout' });
        expect(vsIsGameOver(base)).toBe(false);
        expect(vsIsGameOver(mkState({ phase: 'playerTurn' }))).toBe(false);
        const brokeHost = mkState({
            phase: 'payout',
            players: [mkPlayer('Host', [], 0), mkPlayer('Guest', [])],
        });
        expect(vsIsGameOver(brokeHost)).toBe(true);
        expect(vsGetWinner(brokeHost)).toBe(1);
        const brokeDealer = mkState({ phase: 'payout', dealerChips: 0 });
        expect(vsIsGameOver(brokeDealer)).toBe(true);
        // Higher chips takes it when the dealer falls.
        const rich = mkState({
            phase: 'payout',
            dealerChips: 0,
            players: [mkPlayer('Host', [], 1200), mkPlayer('Guest', [], 900)],
        });
        expect(vsGetWinner(rich)).toBe(0);
        expect(vsGetWinner(base)).toBe(null);
    });
    test('can-double-down requires exactly two cards and funds', () => {
        const ok = mkState({ players: [mkPlayer('Host', [handOf([9, 2])]), mkPlayer('Guest', [])] });
        expect(vsCanDoubleDown(ok)).toBe(true);
        const three = mkState({ players: [mkPlayer('Host', [handOf([2, 3, 4])]), mkPlayer('Guest', [])] });
        expect(vsCanDoubleDown(three)).toBe(false);
        expect(vsCanDoubleDown({ ...ok, phase: 'betting' })).toBe(false);
    });
});
//# sourceMappingURL=multiplayer.test.js.map