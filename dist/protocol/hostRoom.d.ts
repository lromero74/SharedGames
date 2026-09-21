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
import type { EngineSurface, NetTransport, SeatDecl } from './types.js';
export interface HostRoomOptions<S, A extends {
    type: string;
}> {
    engine: EngineSurface<S, A>;
    transport: NetTransport;
    seats: SeatDecl[];
    /** Apply a legal intent. Returns the next state. */
    apply: (state: S, action: A, playerRef: string) => S;
    onState?: (state: S, forRef: string) => void;
    onIllegalIntent?: (playerRef: string, action: A) => void;
    onVersionMismatch?: (got: {
        gameId: string;
        rulesVersion: number;
    }) => void;
}
export interface HostRoom<S> {
    /** Current (host) state. Guests should use the last snapshot received. */
    readonly state: S;
    /** Guest-side: send an intent to the host. */
    sendIntent: (action: {
        type: string;
        [key: string]: unknown;
    }) => void;
    /** Host-side: run one AI seat. Returns false when no AI action applied. */
    runAiSeat: (ref: string) => boolean;
    /**
     * Host-side: replace the state (e.g. deal the next round via the engine's
     * `nextRound`) and broadcast. No-op when called off-host.
     */
    setState: (next: S) => void;
    /** Host-side: guest (re)join — send it a fresh sanitized snapshot. */
    syncGuest: (ref: string) => void;
    dispose: () => void;
}
/** Nobody-view ref: `sanitizeForGuest(state, '')` must hide every seat. */
export declare const NOBODY_REF = "";
export declare function createHostRoom<S, A extends {
    type: string;
}>(initial: S, opts: HostRoomOptions<S, A>): HostRoom<S>;
//# sourceMappingURL=hostRoom.d.ts.map