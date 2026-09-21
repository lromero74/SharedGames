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
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
import { aiBid, type Play, type SpadesState } from './engine.js';
export { aiBid as aiRoomBid };
export type { Play as RoomPlay };
/** Intents the room engine accepts (shared with the room surface). */
export type RoomSpadesAction = {
    type: 'bid';
    bid: number;
    blind?: boolean;
} | {
    type: 'play';
    cardIndex: number;
};
/** A team pairing: two pairs covering all four seats exactly once. */
export type TeamPairing = [[number, number], [number, number]];
export interface RoomSpadesState extends SpadesState {
    /** Seats driven by intents (humans); the rest are host-driven AI. */
    humanSeats: number[];
    /** Partnership pairing used for scoring and AI partner awareness. */
    teams: TeamPairing;
}
export interface RoomGameConfig {
    /**
     * Defaults to `[0, 1]` (ZenithGrid VS shape). 0–4 distinct seats: empty is
     * a full simulation (every seat host-driven), all four is a full-human
     * table. Seats not listed are host-driven AI.
     */
    humanSeats?: number[];
    /** Defaults to `[[0, 1], [2, 3]]` (humans vs AI). Must cover all seats. */
    teams?: TeamPairing;
    /** Defaults to `['blindNil']`, mirroring the single-seat engine. */
    variantFlags?: string[];
}
export declare function createRoomGame(rng?: Rng, config?: RoomGameConfig): RoomSpadesState;
/** Seat bid. Any seat may bid in any order (humans via intents, AI via host). */
export declare function submitRoomBid(state: RoomSpadesState, player: number, bid: number, blindNil?: boolean): RoomSpadesState;
export declare function getRoomValidPlays(state: RoomSpadesState, player: number): number[];
/** Seat play. No embedded AI: the host advances AI seats explicitly. */
export declare function playRoomCard(state: RoomSpadesState, player: number, cardIndex: number): RoomSpadesState;
export declare function nextRoomRound(state: RoomSpadesState, rng?: Rng): RoomSpadesState;
/**
 * AI card choice keyed off the room's configured teams. The VS original passed
 * `(current+2)%4` as the partner — correct only for cross-partner pairings —
 * so with [[0,1],[2,3]] it read the wrong seat and trumped winning partners.
 */
export declare function aiChooseRoomCard(hand: Card[], state: RoomSpadesState): number;
//# sourceMappingURL=multiplayer.d.ts.map