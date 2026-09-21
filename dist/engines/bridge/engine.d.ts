/**
 * Bridge engine — pure logic, no React.
 *
 * 4 players in 2 teams: Player 0 (human) + Player 2 (AI partner)
 * vs Player 1 (AI) + Player 3 (AI).
 *
 * Simplified contract bridge: bidding, declarer/dummy, trick-taking, scoring.
 */
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export type Strain = 'clubs' | 'diamonds' | 'hearts' | 'spades' | 'nt';
export type Phase = 'bidding' | 'playing' | 'trickComplete' | 'handOver' | 'gameOver';
export interface Bid {
    player: number;
    level: number;
    strain: Strain | null;
}
export interface TrickCard {
    card: Card;
    player: number;
}
export interface BridgeState {
    hands: Card[][];
    bids: Bid[];
    contract: Bid | null;
    declarer: number | null;
    dummy: number | null;
    currentTrick: TrickCard[];
    tricksWon: number[];
    teamScores: number[];
    phase: Phase;
    currentPlayer: number;
    dealer: number;
    trumpSuit: Strain | null;
    ledSuit: string | null;
    message: string;
    consecutivePasses: number;
    dummyRevealed: boolean;
    lastTrickWinner: number | null;
}
export declare const STRAIN_ORDER: Strain[];
export declare const PLAYER_NAMES: string[];
export declare const TEAM_NAMES: string[];
export declare const WINNING_SCORE = 500;
/** Count high-card points: A=4, K=3, Q=2, J=1. */
export declare function countHCP(hand: Card[]): number;
/** Check if a new bid is strictly higher than the current bid. */
export declare function isHigherBid(newLevel: number, newStrain: Strain, currentLevel: number, currentStrain: Strain): boolean;
export declare function createBridgeGame(rng?: Rng): BridgeState;
export declare function makeBid(state: BridgeState, level: number, strain: Strain, rng?: Rng): BridgeState;
export declare function passBid(state: BridgeState, rng?: Rng): BridgeState;
export declare function playCard(state: BridgeState, playerIdx: number, cardIndex: number): BridgeState;
export declare function getValidPlays(state: BridgeState, playerIdx: number): number[];
export declare function scoreHand(contract: Bid, tricksTaken: number, _declarerTeam: number): {
    points: number;
    breakdown: string;
};
export declare function nextHand(state: BridgeState, rng?: Rng): BridgeState;
export declare function strainSymbol(strain: Strain): string;
export declare function strainName(strain: Strain): string;
export declare function formatBid(bid: Bid): string;
//# sourceMappingURL=engine.d.ts.map