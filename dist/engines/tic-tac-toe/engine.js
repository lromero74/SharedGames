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
import { defaultRng } from '../../protocol/rng.js';
const WIN_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
    [0, 4, 8], [2, 4, 6], // diagonals
];
export function createBoard() {
    return Array(9).fill(null);
}
export function checkWinner(board) {
    for (const line of WIN_LINES) {
        const [a, b, c] = line;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return { winner: board[a], line };
        }
    }
    return null;
}
export function isBoardFull(board) {
    return board.every(cell => cell !== null);
}
function getEmptyCells(board) {
    return board.reduce((acc, cell, i) => {
        if (cell === null)
            acc.push(i);
        return acc;
    }, []);
}
function minimax(board, isMaximizing, aiPlayer, depth) {
    const opponent = aiPlayer === 'X' ? 'O' : 'X';
    const result = checkWinner(board);
    // Prefer faster wins (higher score) and slower losses (less negative)
    if (result)
        return result.winner === aiPlayer ? 10 - depth : depth - 10;
    if (isBoardFull(board))
        return 0;
    const emptyCells = getEmptyCells(board);
    if (isMaximizing) {
        let best = -Infinity;
        for (const i of emptyCells) {
            board[i] = aiPlayer;
            best = Math.max(best, minimax(board, false, aiPlayer, depth + 1));
            board[i] = null;
        }
        return best;
    }
    else {
        let best = Infinity;
        for (const i of emptyCells) {
            board[i] = opponent;
            best = Math.min(best, minimax(board, true, aiPlayer, depth + 1));
            board[i] = null;
        }
        return best;
    }
}
export function getAIMove(board, aiPlayer, difficulty, rng = defaultRng) {
    const emptyCells = getEmptyCells(board);
    if (emptyCells.length === 0)
        return -1;
    if (difficulty === 'easy') {
        return emptyCells[Math.floor(rng() * emptyCells.length)];
    }
    // Hard mode: minimax
    let bestScore = -Infinity;
    let bestMove = emptyCells[0];
    for (const i of emptyCells) {
        board[i] = aiPlayer;
        const score = minimax(board, false, aiPlayer, 0);
        board[i] = null;
        if (score > bestScore) {
            bestScore = score;
            bestMove = i;
        }
    }
    return bestMove;
}
//# sourceMappingURL=engine.js.map