/**
 * Video Poker (Jacks or Better) engine — pure logic, no React.
 */
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export type Phase = 'betting' | 'dealt' | 'drawing' | 'result';
export interface VideoPokerState {
    hand: Card[];
    held: boolean[];
    deck: Card[];
    credits: number;
    bet: number;
    phase: Phase;
    lastResult: HandResult | null;
    message: string;
}
export interface HandResult {
    name: string;
    multiplier: number;
}
export declare const STARTING_CREDITS = 100;
export declare const MAX_BET = 5;
export declare const MIN_BET = 1;
declare const PAY_TABLE: {
    name: string;
    multiplier: number;
    maxBetMultiplier?: number;
}[];
export declare function getPayTable(): typeof PAY_TABLE;
export declare function evaluateHand(cards: Card[], bet: number): HandResult | null;
export declare function createVideoPokerGame(): VideoPokerState;
export declare function setBet(state: VideoPokerState, bet: number): VideoPokerState;
export declare function deal(state: VideoPokerState, rng?: Rng): VideoPokerState;
export declare function toggleHold(state: VideoPokerState, index: number): VideoPokerState;
export declare function draw(state: VideoPokerState): VideoPokerState;
export declare function newHand(state: VideoPokerState): VideoPokerState;
export declare function isGameOver(state: VideoPokerState): boolean;
export {};
//# sourceMappingURL=engine.d.ts.map