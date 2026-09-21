/**
 * Hearts engine — pure logic, no React.
 *
 * 4 players: 1 human (South/index 0) + 3 AI.
 * Standard Hearts rules with passing and shoot-the-moon.
 */
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export type Phase = 'passing' | 'playing' | 'trickComplete' | 'roundOver' | 'gameOver';
export interface Play {
    player: number;
    card: Card;
}
export type PassDirection = 'left' | 'right' | 'across' | 'none';
export interface HeartsState {
    hands: Card[][];
    currentTrick: Play[];
    completedTricks: Play[][];
    scores: number[];
    roundScores: number[];
    phase: Phase;
    currentPlayer: number;
    leadPlayer: number;
    passDirection: PassDirection;
    selectedCards: number[];
    heartsBroken: boolean;
    roundNumber: number;
    message: string;
}
export declare const GAME_OVER_SCORE = 100;
export declare const PLAYER_NAMES: string[];
export declare function sortHand(hand: Card[]): Card[];
export declare function createHeartsGame(rng?: Rng): HeartsState;
export declare function togglePassCard(state: HeartsState, cardIndex: number): HeartsState;
export declare function confirmPass(state: HeartsState): HeartsState;
export declare function playCard(state: HeartsState, cardIndex: number): HeartsState;
export declare function getValidPlays(state: HeartsState): number[];
export declare function nextRound(state: HeartsState, rng?: Rng): HeartsState;
//# sourceMappingURL=engine.d.ts.map