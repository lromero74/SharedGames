/**
 * Minesweeper game engine — pure logic, no React.
 *
 * Handles board generation, cell reveal (with flood fill),
 * flagging, and win detection. Seam vs the ZenithGrid original:
 * `generateBoard` takes a threaded `Rng` (the original drew global
 * `Math.random`). Everything else is behavior-identical.
 */
import { type Rng } from '../../protocol/rng.js';
export interface Cell {
    isMine: boolean;
    isRevealed: boolean;
    isFlagged: boolean;
    adjacentMines: number;
}
export type MineBoard = Cell[][];
/** Get adjacent cell coordinates. */
export declare function getAdjacentCells(row: number, col: number, rows: number, cols: number): [number, number][];
/** Count mines adjacent to a cell. */
export declare function countAdjacentMines(board: MineBoard, row: number, col: number): number;
/** Generate a board with mines, ensuring safe cell and its neighbors are mine-free. */
export declare function generateBoard(rows: number, cols: number, mines: number, safeRow: number, safeCol: number, rng?: Rng): MineBoard;
/** Reveal a cell. If it's blank (0 adjacent mines), flood fill. Returns whether a mine was hit. */
export declare function revealCell(board: MineBoard, row: number, col: number): {
    board: MineBoard;
    hitMine: boolean;
};
/** Toggle flag on a cell. Only works on hidden cells. */
export declare function toggleFlag(board: MineBoard, row: number, col: number): MineBoard;
/** Check if all non-mine cells are revealed. */
export declare function checkWin(board: MineBoard): boolean;
//# sourceMappingURL=engine.d.ts.map