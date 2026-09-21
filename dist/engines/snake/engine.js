/**
 * Snake game engine — pure functions, no React dependencies.
 *
 * Seams vs the ZenithGrid original: `generateFood` takes a threaded `Rng`
 * (the original drew global `Math.random`), so headless runs and tests are
 * seedable. Everything else is byte-for-behavior identical.
 */
import { defaultRng } from '../../protocol/rng.js';
const OPPOSITES = {
    UP: 'DOWN',
    DOWN: 'UP',
    LEFT: 'RIGHT',
    RIGHT: 'LEFT',
};
export function getNextHead(head, direction) {
    switch (direction) {
        case 'UP': return { x: head.x, y: head.y - 1 };
        case 'DOWN': return { x: head.x, y: head.y + 1 };
        case 'LEFT': return { x: head.x - 1, y: head.y };
        case 'RIGHT': return { x: head.x + 1, y: head.y };
    }
}
export function moveSnake(snake, direction, growing) {
    const newHead = getNextHead(snake[0], direction);
    const newSnake = [newHead, ...snake];
    if (!growing)
        newSnake.pop();
    return newSnake;
}
export function checkWallCollision(head, gridSize) {
    return head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize;
}
export function checkSelfCollision(snake) {
    const [head, ...body] = snake;
    return body.some(seg => seg.x === head.x && seg.y === head.y);
}
export function isOppositeDirection(current, next) {
    return OPPOSITES[current] === next;
}
export function wrapPosition(pos, gridSize) {
    return {
        x: ((pos.x % gridSize) + gridSize) % gridSize,
        y: ((pos.y % gridSize) + gridSize) % gridSize,
    };
}
export function generateFood(snake, gridSize, rng = defaultRng) {
    const occupied = new Set(snake.map(s => `${s.x},${s.y}`));
    let pos;
    do {
        pos = {
            x: Math.floor(rng() * gridSize),
            y: Math.floor(rng() * gridSize),
        };
    } while (occupied.has(`${pos.x},${pos.y}`));
    return pos;
}
export function getSpeed(score) {
    // Speed increases every 5 points, starting at 150ms, min 60ms
    return Math.max(60, 150 - Math.floor(score / 5) * 10);
}
//# sourceMappingURL=engine.js.map