/**
 * Chess engine — full rules including castling, en passant, promotion,
 * check/checkmate/stalemate detection, and minimax AI with alpha-beta pruning.
 */
export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';
export type PieceColor = 'white' | 'black';
export interface Piece {
    type: PieceType;
    color: PieceColor;
}
export interface Move {
    fromRow: number;
    fromCol: number;
    toRow: number;
    toCol: number;
    promotion?: PieceType;
    castle?: 'kingside' | 'queenside';
    enPassant?: boolean;
}
export interface ChessState {
    board: (Piece | null)[][];
    currentPlayer: PieceColor;
    castlingRights: {
        whiteKingside: boolean;
        whiteQueenside: boolean;
        blackKingside: boolean;
        blackQueenside: boolean;
    };
    enPassantTarget: [number, number] | null;
    halfMoveClock: number;
    moveHistory: Move[];
    positionHistory: string[];
    capturedPieces: {
        white: PieceType[];
        black: PieceType[];
    };
}
/** Generate a deterministic key for a board position (for threefold repetition). */
export declare function getPositionKey(state: ChessState): string;
export declare function createBoard(): ChessState;
export declare function getPieceSymbol(piece: Piece): string;
export declare function isInCheck(state: ChessState, player: PieceColor): boolean;
/** Get all legal moves for a piece, filtering out moves that leave own king in check. */
export declare function getValidMoves(state: ChessState, row: number, col: number): Move[];
/** Apply a move, returning new state. Immutable. */
export declare function applyMove(state: ChessState, move: Move): ChessState;
export declare function isCheckmate(state: ChessState, player: PieceColor): boolean;
export declare function isStalemate(state: ChessState, player: PieceColor): boolean;
export declare function isDraw(state: ChessState): boolean;
/** Get best AI move for the current player at given depth. */
export declare function getAIMove(state: ChessState, depth: number): Move | null;
//# sourceMappingURL=engine.d.ts.map