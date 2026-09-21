import { describe, test, expect } from 'vitest';
import { mulberry32 } from '../../protocol/rng.js';
import { applyAction, buildMatchResult, createGame, legalActions, sanitizeForGuest, seatRef, spadesEngine, } from './index.js';
import { createSpadesGame } from './engine.js';
const seats = [
    { ref: seatRef(0), kind: 'human' },
    { ref: seatRef(1), kind: 'ai' },
    { ref: seatRef(2), kind: 'ai' },
    { ref: seatRef(3), kind: 'ai' },
];
describe('spades surface', () => {
    test('bidding offers 14 bids plus a blind-nil variant of zero', () => {
        const s = createGame(mulberry32(5));
        const actions = legalActions(s, seatRef(0));
        expect(actions.filter(a => a.type === 'bid')).toHaveLength(15);
        expect(actions).toContainEqual({ type: 'bid', bid: 0, blind: true });
    });
    test('only seat 0 ever has intents', () => {
        const s = createGame(mulberry32(5));
        expect(legalActions(s, seatRef(1))).toEqual([]);
        expect(legalActions(s, 'spectator')).toEqual([]);
        // ... and foreign intents apply as no-ops
        expect(applyAction(s, { type: 'bid', bid: 3 }, seatRef(2))).toBe(s);
    });
    test('blind nil requires the blindNil variant flag', () => {
        const open = createGame(mulberry32(5));
        const closed = createGame(mulberry32(5), { variantFlags: [] });
        expect(applyAction(open, { type: 'bid', bid: 0, blind: true }, seatRef(0)).bidTypes[0]).toBe('blind');
        expect(applyAction(closed, { type: 'bid', bid: 0, blind: true }, seatRef(0)).bidTypes[0]).toBe('regular');
    });
    test('unknown variant flags are rejected', () => {
        expect(() => createSpadesGame(mulberry32(5), { variantFlags: ['nope'] })).toThrow(/Unknown spades variant flag/);
    });
    test('sanitize hides every hand but the seat', () => {
        const s = createGame(mulberry32(5));
        const view = sanitizeForGuest(s, seatRef(2));
        expect(view.hands[2]).toHaveLength(13);
        expect(view.hands[0]).toEqual([]);
        expect(view.hands[1]).toEqual([]);
        expect(sanitizeForGuest(s, '').hands.flat()).toEqual([]);
    });
    test('buildMatchResult places teams and reports variant flags', () => {
        let s = createGame(mulberry32(5));
        s = { ...s, phase: 'gameOver', teamScores: [540, 120] };
        const result = buildMatchResult(s, 'zenith-grid', seats);
        expect(result.gameId).toBe('spades');
        expect(result.seats.find(x => x.ref === seatRef(0))).toMatchObject({ placement: 1, score: 540, kind: 'human' });
        expect(result.seats.find(x => x.ref === seatRef(1))).toMatchObject({ placement: 2, score: 120 });
        expect(result.variantFlags).toEqual(['blindNil']);
    });
    test('surface object satisfies the engine contract', () => {
        expect(spadesEngine.gameId).toBe('spades');
        expect(spadesEngine.rulesVersion).toBe(1);
    });
});
//# sourceMappingURL=surface.test.js.map