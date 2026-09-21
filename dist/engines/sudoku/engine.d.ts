/**
 * Sudoku game engine — pure logic, no React.
 *
 * Handles board creation, validation, solving (backtracking),
 * puzzle generation, and conflict detection.
 *
 * Seam vs the ZenithGrid original: puzzle generation takes a threaded
 * `Rng` (the original drew global `Math.random` for givens, removal
 * order, and solved-board diagonal boxes).
 */
import { type Rng } from '../../protocol/rng.js';
export type SudokuBoard = number[][];
export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';
/** Create an empty 9x9 board (all zeros). */
export declare function createEmptyBoard(): SudokuBoard;
/** Clone a board. */
export declare function cloneBoard(board: SudokuBoard): SudokuBoard;
/** Check if placing num at (row, col) is valid. */
export declare function isValidPlacement(board: SudokuBoard, row: number, col: number, num: number): boolean;
/** Solve a sudoku board using backtracking. Returns solved board or null. */
export declare function solveSudoku(board: SudokuBoard): SudokuBoard | null;
/** Count solutions up to maxCount (for uniqueness checking). */
export declare function countSolutions(board: SudokuBoard, maxCount: number): number;
/** Generate a puzzle with a unique solution. */
export declare function generatePuzzle(difficulty: Difficulty, rng?: Rng): {
    puzzle: SudokuBoard;
    solution: SudokuBoard;
};
/** Get all cells that conflict with the value at (row, col). */
export declare function getConflicts(board: SudokuBoard, row: number, col: number): [number, number][];
/** Get all 20 peer cells (same row, column, or box, excluding self). */
export declare function getPeers(row: number, col: number): [number, number][];
//# sourceMappingURL=engine.d.ts.map