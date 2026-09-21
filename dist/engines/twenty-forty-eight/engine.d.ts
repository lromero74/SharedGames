/**
 * 2048 game engine — pure logic, no React.
 *
 * Handles board state, sliding, merging, random tile placement,
 * and win/loss detection. Seam vs the ZenithGrid original:
 * `addRandomTile` takes a threaded `Rng` (the original drew global
 * `Math.random` twice per placement: cell choice + 2-vs-4 roll).
 */
import { type Rng } from '../../protocol/rng.js';
export type Board = number[][];
export type MoveDirection = 'left' | 'right' | 'up' | 'down';
export interface SlideResult {
    row: number[];
    score: number;
}
export interface MoveResult {
    board: Board;
    score: number;
    moved: boolean;
}
/** Create a blank 4x4 board. */
export declare function createBoard(): Board;
/** Slide a single row left, merging adjacent equal tiles. */
export declare function slideRow(row: number[]): SlideResult;
/** Move all tiles in a direction, returning new board + score + whether anything moved. */
export declare function move(board: Board, direction: MoveDirection): MoveResult;
/** Add a random tile (90% = 2, 10% = 4) to a random empty cell. */
export declare function addRandomTile(board: Board, rng?: Rng): Board;
/** Check if any valid moves remain. */
export declare function hasValidMoves(board: Board): boolean;
/** Check if any tile has reached 2048. */
export declare function isGameWon(board: Board): boolean;
/** Count empty cells on the board. */
export declare function countEmpty(board: Board): number;
//# sourceMappingURL=engine.d.ts.map