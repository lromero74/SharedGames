/**
 * `HostRoom` — transport-agnostic host-authoritative room referee.
 *
 * Rules enforced here (see PLAN.md decision 4):
 * - Only the host executes the engine (including all AI seats).
 * - Guests send intents; any intent outside `legalActions` is rejected
 *   and reported (anti-cheat with perks on the line).
 * - Guests receive `sanitizeForGuest` views; resync is a fresh snapshot.
 * - `gameId + rulesVersion` mismatches fail loudly.
 *
 * The room is UI-free: hosts wire `onState` to their renderer and
 * `onIllegalIntent` to their logging/telemetry.
 */
/** Nobody-view ref: `sanitizeForGuest(state, '')` must hide every seat. */
export const NOBODY_REF = '';
export function createHostRoom(initial, opts) {
    const { engine, transport, seats, apply } = opts;
    let state = initial;
    const aiRefs = new Set(seats.filter(s => s.kind === 'ai').map(s => s.ref));
    const broadcast = () => {
        var _a, _b;
        if (!transport.isHost)
            return;
        if (transport.sendTo) {
            for (const s of seats) {
                if (s.ref === transport.playerRef) {
                    (_a = opts.onState) === null || _a === void 0 ? void 0 : _a.call(opts, state, s.ref);
                }
                else {
                    transport.sendTo(s.ref, {
                        type: 'state_sync',
                        state: engine.sanitizeForGuest(state, s.ref),
                    });
                }
            }
            return;
        }
        // Broadcast-only channel: one snapshot with nobody's seat visible.
        // Guests retain their own seat locally (both apps already do this).
        transport.send({ type: 'state_sync', state: engine.sanitizeForGuest(state, NOBODY_REF) });
        (_b = opts.onState) === null || _b === void 0 ? void 0 : _b.call(opts, state, transport.playerRef);
    };
    const applyIntent = (playerRef, raw) => {
        var _a;
        const legal = engine.legalActions(state, playerRef);
        const match = legal.find(a => actionsEqual(a, raw));
        if (!match) {
            (_a = opts.onIllegalIntent) === null || _a === void 0 ? void 0 : _a.call(opts, playerRef, raw);
            return;
        }
        state = apply(state, match, playerRef);
        broadcast();
    };
    const disposeTransport = transport.onMessage((senderRef, msg) => {
        var _a, _b;
        if (isStateSync(msg)) {
            if (!transport.isHost) {
                state = msg.state;
                (_a = opts.onState) === null || _a === void 0 ? void 0 : _a.call(opts, state, transport.playerRef);
            }
            return;
        }
        const wire = msg;
        if (wire.gameId !== engine.gameId || wire.rulesVersion !== engine.rulesVersion) {
            (_b = opts.onVersionMismatch) === null || _b === void 0 ? void 0 : _b.call(opts, { gameId: wire.gameId, rulesVersion: wire.rulesVersion });
            return;
        }
        if (transport.isHost) {
            applyIntent(senderRef, wire.action);
        }
    });
    return {
        get state() {
            return state;
        },
        sendIntent: action => {
            transport.send({ gameId: engine.gameId, rulesVersion: engine.rulesVersion, action });
        },
        runAiSeat: ref => {
            if (!transport.isHost || !aiRefs.has(ref))
                return false;
            const legal = engine.legalActions(state, ref);
            if (legal.length === 0)
                return false;
            state = apply(state, legal[0], ref);
            broadcast();
            return true;
        },
        setState: next => {
            if (!transport.isHost)
                return;
            state = next;
            broadcast();
        },
        syncGuest: ref => {
            if (!transport.isHost)
                return;
            if (transport.sendTo) {
                transport.sendTo(ref, { type: 'state_sync', state: engine.sanitizeForGuest(state, ref) });
            }
            else {
                transport.send({ type: 'state_sync', state: engine.sanitizeForGuest(state, NOBODY_REF) });
            }
        },
        dispose: () => {
            disposeTransport();
        },
    };
}
function actionsEqual(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
}
function isStateSync(msg) {
    return 'state' in msg;
}
//# sourceMappingURL=hostRoom.js.map