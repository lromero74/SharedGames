/**
 * Ultimate Tic-Tac-Toe engine — pure logic, no React.
 *
 * Handles board state, move validation, sub-board/meta-board win
 * detection, and active board tracking.
 *
 * Seam vs the ZenithGrid original: the random-fallback AI move takes a
 * threaded `Rng` (the original drew global `Math.random`).
 */
import { type Rng } from '../../protocol/rng.js';
export type Player = 'X' | 'O';
export type CellValue = Player | null;
export type SubBoard = CellValue[];
export type MetaCell = Player | 'draw' | null;
/** Create 9 empty sub-boards (each has 9 cells). */
export declare function createBoards(): SubBoard[];
/** Create empty meta board. */
export declare function createMetaBoard(): MetaCell[];
/** Check if a sub-board has a winner or is drawn. */
export declare function checkSubBoardWinner(board: SubBoard): Player | 'draw' | null;
/** Check if the meta board has a winner. */
export declare function checkMetaWinner(meta: MetaCell[]): Player | null;
/** Determine active board from last move's cell position. */
export declare function getActiveBoard(lastCellIndex: number | null): number | null;
/** Get all valid moves as [boardIndex, cellIndex] pairs. */
export declare function getValidMoves(boards: SubBoard[], meta: MetaCell[], activeBoard: number | null): [number, number][];
interface MoveResult {
    boards: SubBoard[];
    meta: MetaCell[];
    nextActiveBoard: number | null;
    winner: Player | null;
    isDraw: boolean;
}
/** Make a move and return updated state. */
export declare function makeMove(boards: SubBoard[], meta: MetaCell[], boardIndex: number, cellIndex: number, player: Player): MoveResult;
/** Get AI move using simple heuristic (not full minimax — too expensive). */
export declare function getAIMove(boards: SubBoard[], meta: MetaCell[], activeBoard: number | null, player: Player, rng?: Rng): [number, number] | null;
export {};
//# sourceMappingURL=engine.d.ts.map