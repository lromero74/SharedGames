/**
 * Minesweeper game engine — pure logic, no React.
 *
 * Handles board generation, cell reveal (with flood fill),
 * flagging, and win detection. Seam vs the ZenithGrid original:
 * `generateBoard` takes a threaded `Rng` (the original drew global
 * `Math.random`). Everything else is behavior-identical.
 */
import { defaultRng } from '../../protocol/rng.js';
/** Get adjacent cell coordinates. */
export function getAdjacentCells(row, col, rows, cols) {
    const adj = [];
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0)
                continue;
            const nr = row + dr;
            const nc = col + dc;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
                adj.push([nr, nc]);
            }
        }
    }
    return adj;
}
/** Count mines adjacent to a cell. */
export function countAdjacentMines(board, row, col) {
    const rows = board.length;
    const cols = board[0].length;
    return getAdjacentCells(row, col, rows, cols)
        .filter(([r, c]) => board[r][c].isMine)
        .length;
}
/** Generate a board with mines, ensuring safe cell and its neighbors are mine-free. */
export function generateBoard(rows, cols, mines, safeRow, safeCol, rng = defaultRng) {
    // Create empty board
    const board = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ({
        isMine: false,
        isRevealed: false,
        isFlagged: false,
        adjacentMines: 0,
    })));
    // Determine safe zone (safe cell + neighbors)
    const safeZone = new Set();
    safeZone.add(`${safeRow},${safeCol}`);
    for (const [r, c] of getAdjacentCells(safeRow, safeCol, rows, cols)) {
        safeZone.add(`${r},${c}`);
    }
    // Place mines randomly
    let placed = 0;
    const totalCells = rows * cols;
    const maxMines = Math.min(mines, totalCells - safeZone.size);
    while (placed < maxMines) {
        const r = Math.floor(rng() * rows);
        const c = Math.floor(rng() * cols);
        if (!board[r][c].isMine && !safeZone.has(`${r},${c}`)) {
            board[r][c].isMine = true;
            placed++;
        }
    }
    // Calculate adjacent mine counts
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (!board[r][c].isMine) {
                board[r][c].adjacentMines = countAdjacentMines(board, r, c);
            }
        }
    }
    return board;
}
/** Clone a board. */
function cloneBoard(board) {
    return board.map(row => row.map(cell => ({ ...cell })));
}
/** Reveal a cell. If it's blank (0 adjacent mines), flood fill. Returns whether a mine was hit. */
export function revealCell(board, row, col) {
    const newBoard = cloneBoard(board);
    const cell = newBoard[row][col];
    if (cell.isRevealed || cell.isFlagged) {
        return { board: newBoard, hitMine: false };
    }
    cell.isRevealed = true;
    if (cell.isMine) {
        return { board: newBoard, hitMine: true };
    }
    // Flood fill for blank cells
    if (cell.adjacentMines === 0) {
        const rows = board.length;
        const cols = board[0].length;
        const stack = getAdjacentCells(row, col, rows, cols);
        while (stack.length > 0) {
            const [r, c] = stack.pop();
            const neighbor = newBoard[r][c];
            if (neighbor.isRevealed || neighbor.isFlagged || neighbor.isMine)
                continue;
            neighbor.isRevealed = true;
            if (neighbor.adjacentMines === 0) {
                stack.push(...getAdjacentCells(r, c, rows, cols));
            }
        }
    }
    return { board: newBoard, hitMine: false };
}
/** Toggle flag on a cell. Only works on hidden cells. */
export function toggleFlag(board, row, col) {
    const newBoard = cloneBoard(board);
    const cell = newBoard[row][col];
    if (!cell.isRevealed) {
        cell.isFlagged = !cell.isFlagged;
    }
    return newBoard;
}
/** Check if all non-mine cells are revealed. */
export function checkWin(board) {
    return board.flat().every(cell => cell.isMine || cell.isRevealed);
}
//# sourceMappingURL=engine.js.map