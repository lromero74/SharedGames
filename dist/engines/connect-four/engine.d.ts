/**
 * Connect Four game engine — pure logic, no React.
 *
 * Handles board state, disc dropping, win detection,
 * and AI with minimax + alpha-beta pruning.
 */
export type Player = 'red' | 'yellow';
export type Cell = Player | null;
export type Board = Cell[][];
export declare const ROWS = 6;
export declare const COLS = 7;
export interface WinResult {
    player: Player;
    cells: [number, number][];
}
export interface DropResult {
    board: Board;
    row: number;
}
/** Create an empty 6x7 board. */
export declare function createBoard(): Board;
/** Drop a disc into a column. Returns new board and the row it landed on. */
export declare function dropDisc(board: Board, col: number, player: Player): DropResult;
/** Check for a winner. Returns winning player and cells, or null. */
export declare function checkWinner(board: Board): WinResult | null;
/** Get columns that aren't full. */
export declare function getValidColumns(board: Board): number[];
/** Check if the board is completely full. */
export declare function isBoardFull(board: Board): boolean;
/** AI move using minimax with alpha-beta pruning. */
export declare function getAIMove(board: Board, aiPlayer: Player, depth: number): number;
//# sourceMappingURL=engine.d.ts.map