import { describe, test, expect, vi } from 'vitest';
import { createHostRoom } from './hostRoom.js';
import { mulberry32 } from './rng.js';
const seats = [
    { ref: 'seat:0', kind: 'human' },
    { ref: 'seat:1', kind: 'human' },
    { ref: 'seat:2', kind: 'ai' },
];
const engine = {
    gameId: 'counter',
    rulesVersion: 1,
    createGame: () => ({ count: 0 }),
    legalActions: state => state.count >= 10 ? [] : [{ type: 'add', n: 1 }, { type: 'add', n: 2 }],
    isGameOver: state => state.count >= 10,
    buildMatchResult: (state, appId, seatDecls) => ({
        gameId: 'counter',
        rulesVersion: 1,
        appId,
        seats: seatDecls.map((s, i) => ({ ref: s.ref, kind: s.kind, placement: i + 1, score: state.count })),
        variantFlags: [],
    }),
    // Nobody-view ('') hides every seat, per the NOBODY_REF contract.
    sanitizeForGuest: (state, ref) => (ref === 'seat:0' ? state : { count: -1 }),
};
function loopback(bus, ref, isHost, direct) {
    const inbox = [];
    bus.hosts.push((sender, msg) => {
        for (const cb of inbox)
            cb(sender, msg);
    });
    return {
        playerRef: ref,
        isHost,
        send: msg => {
            for (const deliver of bus.hosts)
                deliver(ref, msg);
        },
        ...(direct
            ? {
                sendTo: (_target, msg) => {
                    for (const deliver of bus.hosts)
                        deliver(ref, msg);
                },
            }
            : {}),
        onMessage: cb => {
            inbox.push(cb);
            return () => {
                const i = inbox.indexOf(cb);
                if (i >= 0)
                    inbox.splice(i, 1);
            };
        },
    };
}
describe('rng', () => {
    test('mulberry32 is deterministic per seed', () => {
        const a = mulberry32(42);
        const b = mulberry32(42);
        expect([a(), a(), a()]).toEqual([b(), b(), b()]);
        expect(mulberry32(1)()).not.toBe(mulberry32(2)());
    });
});
describe('createHostRoom', () => {
    test('host applies legal guest intent; guest gets sanitized snapshot', () => {
        const bus = { hosts: [] };
        const hostStates = [];
        const guestStates = [];
        const host = createHostRoom({ count: 0 }, {
            engine,
            transport: loopback(bus, 'seat:0', true, true),
            seats,
            apply: (s, a) => ({ count: s.count + a.n }),
            onState: s => void hostStates.push(s),
        });
        const guest = createHostRoom({ count: 0 }, {
            engine,
            transport: loopback(bus, 'seat:1', false, true),
            seats,
            apply: (s, a) => ({ count: s.count + a.n }),
            onState: s => void guestStates.push(s),
        });
        guest.sendIntent({ type: 'add', n: 2 });
        // Host applied it to full state; guest sees only the sanitized view.
        expect(host.state).toEqual({ count: 2 });
        expect(guest.state).toEqual({ count: -1 });
        expect(hostStates[hostStates.length - 1]).toEqual({ count: 2 });
        expect(guestStates[guestStates.length - 1]).toEqual({ count: -1 });
        host.dispose();
        guest.dispose();
    });
    test('illegal intents are rejected and reported, state untouched', () => {
        const bus = { hosts: [] };
        const illegal = [];
        const t = loopback(bus, 'seat:0', true, true);
        const room = createHostRoom({ count: 0 }, {
            engine,
            transport: t,
            seats,
            apply: (s, a) => ({ count: s.count + a.n }),
            onIllegalIntent: (ref, action) => void illegal.push({ ref, action }),
        });
        // Simulate an inbound forged intent directly on the bus. Real
        // transports always deliver enveloped actions; the forgery is the
        // illegal payload inside a valid envelope.
        for (const deliver of bus.hosts) {
            deliver('seat:1', { gameId: 'counter', rulesVersion: 1, action: { type: 'add', n: 99 } });
        }
        expect(room.state).toEqual({ count: 0 });
        expect(illegal).toHaveLength(1);
        expect(illegal[0].ref).toBe('seat:1');
        room.dispose();
    });
    test('version mismatch fails loudly without touching state', () => {
        const bus = { hosts: [] };
        const mismatches = [];
        const room = createHostRoom({ count: 0 }, {
            engine,
            transport: loopback(bus, 'seat:0', true, true),
            seats,
            apply: s => s,
            onVersionMismatch: got => void mismatches.push(got),
        });
        for (const deliver of bus.hosts) {
            deliver('seat:1', { gameId: 'counter', rulesVersion: 999, action: { type: 'add', n: 1 } });
        }
        expect(room.state).toEqual({ count: 0 });
        expect(mismatches).toEqual([{ gameId: 'counter', rulesVersion: 999 }]);
        room.dispose();
    });
    test('AI seats run on host only, and runAiSeat reports honestly', () => {
        const bus = { hosts: [] };
        const room = createHostRoom({ count: 0 }, {
            engine,
            transport: loopback(bus, 'seat:0', true, true),
            seats,
            apply: (s, a) => ({ count: s.count + a.n }),
        });
        expect(room.runAiSeat('seat:2')).toBe(true);
        expect(room.state).toEqual({ count: 1 });
        expect(room.runAiSeat('seat:1')).toBe(false); // human seat
        room.dispose();
        const guest = createHostRoom({ count: 0 }, {
            engine,
            transport: loopback(bus, 'seat:1', false, true),
            seats,
            apply: s => s,
        });
        expect(guest.runAiSeat('seat:2')).toBe(false); // guests never run AI
        guest.dispose();
    });
    test('broadcast-only transports get the nobody-view snapshot', () => {
        const bus = { hosts: [] };
        const seen = [];
        const t = loopback(bus, 'seat:0', true, false);
        const origSend = t.send;
        t.send = msg => {
            seen.push(msg);
            origSend(msg);
        };
        const room = createHostRoom({ count: 5 }, {
            engine,
            transport: t,
            seats,
            apply: s => s,
        });
        room.syncGuest('seat:1');
        expect(seen).toHaveLength(1);
        expect(seen[0]).toEqual({ type: 'state_sync', state: { count: -1 } });
        room.dispose();
    });
});
//# sourceMappingURL=hostRoom.test.js.map