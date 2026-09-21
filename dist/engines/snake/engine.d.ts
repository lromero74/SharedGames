/**
 * Snake game engine — pure functions, no React dependencies.
 *
 * Seams vs the ZenithGrid original: `generateFood` takes a threaded `Rng`
 * (the original drew global `Math.random`), so headless runs and tests are
 * seedable. Everything else is byte-for-behavior identical.
 */
import { type Rng } from '../../protocol/rng.js';
export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
export interface Position {
    x: number;
    y: number;
}
export declare function getNextHead(head: Position, direction: Direction): Position;
export declare function moveSnake(snake: Position[], direction: Direction, growing: boolean): Position[];
export declare function checkWallCollision(head: Position, gridSize: number): boolean;
export declare function checkSelfCollision(snake: Position[]): boolean;
export declare function isOppositeDirection(current: Direction, next: Direction): boolean;
export declare function wrapPosition(pos: Position, gridSize: number): Position;
export declare function generateFood(snake: Position[], gridSize: number, rng?: Rng): Position;
export declare function getSpeed(score: number): number;
//# sourceMappingURL=engine.d.ts.map