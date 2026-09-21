/**
 * Spoons card game engine — pure logic, no side effects.
 *
 * Rules:
 * - 3 players (1 human + 2 AI), 2 spoons in center
 * - Each player gets 4 cards
 * - Players pass cards around the circle trying to collect 4 of a kind
 * - Dealer draws from draw pile; others pick up the card passed from right
 * - Each player holds 5 cards, discards 1 (passed left)
 * - When someone gets 4 of a kind, they grab a spoon — everyone races!
 * - Player without a spoon gets a letter from S-P-O-O-N-S
 * - 6 letters = eliminated. Last player standing wins.
 *
 * Two modes:
 *   turn-based — sequential draw/discard, classic digital adaptation
 *   real-time  — all players act simultaneously with human-modeled AI timing
 *
 * Three AI difficulties (affect reaction times across all cognitive stages):
 *   easy   — 50th percentile human reactions (slower, more hesitant)
 *   normal — 70th percentile (competent, occasionally fast)
 *   adept  — 90th percentile (quick perception and decisive, but still human)
 */
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export type Phase = 'drawing' | 'discarding' | 'spoonGrab' | 'roundOver' | 'gameOver';
export type GameMode = 'turn-based' | 'real-time';
export type AiDifficulty = 'easy' | 'normal' | 'adept';
export interface PlayerInfo {
    hand: Card[];
    letters: string;
    eliminated: boolean;
    isHuman: boolean;
    name: string;
    grabbedSpoon: boolean;
    /** Spoon grab delay in ms (set per-round based on difficulty). 0 for human. */
    spoonGrabDelay: number;
    /** Card evaluation delay in ms (real-time mode). 0 for human. */
    cardEvalDelay: number;
}
export interface SpoonsState {
    players: PlayerInfo[];
    drawPile: Card[];
    discardPile: Card[];
    passedCard: Card | null;
    currentPlayer: number;
    dealer: number;
    spoonsRemaining: number;
    phase: Phase;
    message: string;
    spoonGrabber: number | null;
    roundLoser: number | null;
    roundNumber: number;
    mode: GameMode;
    difficulty: AiDifficulty;
}
/** Generate spoon grab delay for an AI player. */
export declare function generateSpoonGrabDelay(difficulty: AiDifficulty, rng?: Rng): number;
/** Generate card evaluation delay for an AI player. */
export declare function generateCardEvalDelay(difficulty: AiDifficulty, rng?: Rng): number;
/** Check if a hand contains 4 cards of the same rank. */
export declare function hasFourOfAKind(hand: Card[]): boolean;
/** Get active (non-eliminated) player count. */
export declare function getActiveCount(players: PlayerInfo[]): number;
/** Get next active player index (skipping eliminated). */
export declare function getNextActive(players: PlayerInfo[], from: number): number;
/** Get previous active player index (the player passing to current). */
export declare function getPrevActive(players: PlayerInfo[], from: number): number;
/** Create a new Spoons game with the given mode and difficulty. */
export declare function createSpoonsGame(mode?: GameMode, difficulty?: AiDifficulty, rng?: Rng): SpoonsState;
/** Current player draws a card (from draw pile if dealer, from passed card otherwise). */
export declare function drawCard(state: SpoonsState): SpoonsState;
/** Current player discards a card (index in their 5-card hand). */
export declare function discardCard(state: SpoonsState, cardIndex: number): SpoonsState;
/** A player grabs a spoon. */
export declare function grabSpoon(state: SpoonsState, playerIndex: number): SpoonsState;
/** Start a new round after round over. Regenerates AI reaction times. */
export declare function newRound(state: SpoonsState, rng?: Rng): SpoonsState;
/** AI decides which card to discard from a 5-card hand. Returns card index. */
export declare function aiDiscard(hand: Card[]): number;
/** Get AI spoon grab delays for all active AI players. Uses per-player delays. */
export declare function getAiGrabDelays(state: SpoonsState): Array<{
    playerIndex: number;
    delay: number;
}>;
/** Get AI card evaluation delays for real-time mode. */
export declare function getAiCardEvalDelays(state: SpoonsState): Array<{
    playerIndex: number;
    delay: number;
}>;
/** Check if it's the human player's turn to act. */
export declare function isHumanTurn(state: SpoonsState): boolean;
//# sourceMappingURL=engine.d.ts.map