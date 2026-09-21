/**
 * Tic-Tac-Toe game engine — pure functions, no React dependencies.
 *
 * Board is a flat array of 9 cells (indices 0-8):
 *   0 | 1 | 2
 *   ---------
 *   3 | 4 | 5
 *   ---------
 *   6 | 7 | 8
 *
 * Seam vs the ZenithGrid original: easy-mode AI takes a threaded `Rng`
 * (the original drew global `Math.random`). Minimax is untouched.
 */
import { type Rng } from '../../protocol/rng.js';
export type Player = 'X' | 'O';
export type Cell = Player | null;
export type Board = Cell[];
export type Difficulty = 'easy' | 'hard';
export interface WinResult {
    winner: Player;
    line: [number, number, number];
}
export declare function createBoard(): Board;
export declare function checkWinner(board: Board): WinResult | null;
export declare function isBoardFull(board: Board): boolean;
export declare function getAIMove(board: Board, aiPlayer: Player, difficulty: Difficulty, rng?: Rng): number;
//# sourceMappingURL=engine.d.ts.map