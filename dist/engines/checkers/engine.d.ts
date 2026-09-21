/**
 * Checkers game engine — pure logic, no React.
 *
 * Handles board state, move validation, captures, king promotion,
 * and AI with minimax + alpha-beta pruning.
 */
export type Player = 'red' | 'black';
export interface Piece {
    player: Player;
    isKing: boolean;
}
export type Cell = Piece | null;
export type Board = Cell[][];
export declare const BOARD_SIZE = 8;
export interface Move {
    from: [number, number];
    to: [number, number];
    captures: [number, number][];
    isMultiJump?: boolean;
}
/** Create a standard 8x8 checkers board with pieces in starting positions. */
export declare function createBoard(): Board;
/** Get valid non-capture moves for a piece at (row, col). */
export declare function getValidMoves(board: Board, row: number, col: number): Move[];
/** Get all capture moves for a piece, including multi-jump chains. */
export declare function getCaptureMoves(board: Board, row: number, col: number): Move[];
/** Get all legal moves for a player. Mandatory capture rule enforced. */
export declare function getAllMoves(board: Board, player: Player): Move[];
/** Apply a move to the board. Returns a new board (immutable). */
export declare function applyMove(board: Board, move: Move): Board;
/** Check if a row is the promotion row for a player. */
export declare function isKingRow(row: number, player: Player): boolean;
/** Promote any pieces on their king row. Returns a new board. */
export declare function promoteKings(board: Board): Board;
/** Check if the game is over. Returns the winner or null. */
export declare function checkGameOver(board: Board): Player | null;
/** AI move using minimax with alpha-beta pruning. */
export declare function getAIMove(board: Board, aiPlayer: Player, depth: number): Move | null;
//# sourceMappingURL=engine.d.ts.map