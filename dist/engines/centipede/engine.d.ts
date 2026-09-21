/**
 * Centipede game engine — pure functions, no React dependencies.
 *
 * Classic arcade-style centipede game with mushrooms, spiders,
 * and splitting centipede chains.
 */
import { type Rng } from '../../protocol/rng.js';
export declare const CELL_SIZE = 16;
export declare const COLS = 30;
export declare const ROWS = 30;
export declare const GAME_WIDTH: number;
export declare const GAME_HEIGHT: number;
/** Player is restricted to the bottom N rows */
export declare const PLAYER_ZONE_ROWS = 5;
/** Minimum interval between shots in seconds */
export declare const FIRE_COOLDOWN = 0.2;
export interface Player {
    x: number;
    y: number;
    lives: number;
}
export interface CentipedeSegment {
    x: number;
    y: number;
    dx: number;
    dy: number;
    isHead: boolean;
    speed: number;
    stepAccum: number;
}
export interface Mushroom {
    x: number;
    y: number;
    hp: number;
}
export interface Bullet {
    x: number;
    y: number;
    vy: number;
}
export interface Spider {
    x: number;
    y: number;
    dx: number;
    dy: number;
    alive: boolean;
    lifetime: number;
    points: number;
}
export interface GameState {
    player: Player;
    centipedes: CentipedeSegment[][];
    mushrooms: Mushroom[];
    bullets: Bullet[];
    spider: Spider | null;
    score: number;
    lives: number;
    level: number;
    gameOver: boolean;
    spiderTimer: number;
    invulnerable: number;
}
export declare function createInitialState(level?: number, rng?: Rng): GameState;
export declare function movePlayer(state: GameState, x: number, y: number): GameState;
export declare function fireBullet(state: GameState): GameState;
export declare function updateGame(state: GameState, dt: number, rng?: Rng): GameState;
/** Check if all centipede segments have been cleared */
export declare function isLevelClear(state: GameState): boolean;
export declare function nextLevel(state: GameState): GameState;
//# sourceMappingURL=engine.d.ts.map