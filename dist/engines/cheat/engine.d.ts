import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export type Phase = 'play' | 'challenge' | 'reveal' | 'gameOver';
export interface LastPlay {
    player: number;
    cards: Card[];
    claimedRank: number;
    claimedCount: number;
}
export interface CheatState {
    hands: Card[][];
    pile: Card[];
    currentPlayer: number;
    requiredRank: number;
    lastPlay: LastPlay | null;
    phase: Phase;
    playerCount: number;
    winner: number | null;
    challengeResult: 'honest' | 'bluff' | null;
    challengedBy: number | null;
    passedPlayers: number[];
}
/** Advance rank: A→2→3→...→K→A */
export declare function nextRank(rank: number): number;
/** Create a new Cheat game, dealing 52 cards evenly among players. */
export declare function createCheatGame(playerCount?: number, rng?: Rng): CheatState;
/** Play 1-4 cards from current player's hand, claiming a rank. */
export declare function playCards(state: CheatState, cardIndices: number[], claimedRank: number): CheatState;
/** A player calls BS on the last play. */
export declare function callBS(state: CheatState, challengerIndex: number): CheatState;
/** A player passes on challenging. If all non-playing players pass, advance turn. */
export declare function passChallenge(state: CheatState, playerIndex: number): CheatState;
/** Resolve a challenge: give pile to loser, advance turn. */
export declare function resolveChallenge(state: CheatState): CheatState;
/** AI plays its turn: selects cards and claims the required rank. */
export declare function aiPlayTurn(state: CheatState, rng?: Rng): CheatState;
/** AI decides whether to call BS or pass. */
export declare function aiDecideChallenge(state: CheatState, aiPlayer: number, rng?: Rng): CheatState;
//# sourceMappingURL=engine.d.ts.map