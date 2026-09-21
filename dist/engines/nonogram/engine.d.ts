/**
 * Nonogram (Picross) game engine — pure logic, no React.
 *
 * Handles clue generation, row/column validation,
 * and puzzle completion checking. Zero randomness: verbatim port of the
 * ZenithGrid engine. Puzzle content (`puzzles.ts`) stays host-side.
 */
export type CellState = 'filled' | 'empty' | 'unknown';
export type Grid = CellState[][];
export interface ClueSet {
    rowClues: number[][];
    colClues: number[][];
}
/** Generate row and column clues from a binary solution grid. */
export declare function generateClues(solution: number[][]): ClueSet;
/**
 * Validate a row against its clues.
 * 'unknown' cells are treated as empty for validation.
 */
export declare function validateRow(row: CellState[], clues: number[]): boolean;
/** Validate a column of the grid against its clues. */
export declare function validateColumn(grid: Grid, colIndex: number, clues: number[]): boolean;
/** Check if the puzzle is complete (all rows and columns match clues). */
export declare function isPuzzleComplete(grid: Grid, rowClues: number[][], colClues: number[][]): boolean;
/** Create an empty grid of given dimensions. */
export declare function createGrid(rows: number, cols: number): Grid;
/** Toggle a cell's state: unknown → filled → empty → unknown. */
export declare function toggleCell(grid: Grid, row: number, col: number): Grid;
/** Set a cell to a specific state. */
export declare function setCell(grid: Grid, row: number, col: number, state: CellState): Grid;
//# sourceMappingURL=engine.d.ts.map