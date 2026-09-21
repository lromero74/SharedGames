/**
 * Space Invaders — pure game logic engine.
 *
 * No React or DOM dependencies. Exports types, constants, and
 * pure functions for game state creation and updates.
 */
export declare const GAME_WIDTH = 480;
export declare const GAME_HEIGHT = 560;
export declare const ALIEN_COLS = 11;
export declare const ALIEN_ROWS = 5;
export declare const ALIEN_POINTS: number[];
export interface Player {
    x: number;
    y: number;
    width: number;
    height: number;
}
export interface Alien {
    x: number;
    y: number;
    width: number;
    height: number;
    type: number;
    alive: boolean;
    frame: number;
}
export interface Bullet {
    x: number;
    y: number;
    width: number;
    height: number;
    dy: number;
}
export interface BunkerBlock {
    x: number;
    y: number;
    width: number;
    height: number;
    alive: boolean;
}
export interface UFO {
    x: number;
    y: number;
    dx: number;
    alive: boolean;
    points: number;
}
export interface GameState {
    player: Player;
    aliens: Alien[];
    playerBullets: Bullet[];
    alienBullets: Bullet[];
    bunkers: BunkerBlock[][];
    ufo: UFO | null;
    score: number;
    lives: number;
    wave: number;
    alienDirection: number;
    alienStepDown: boolean;
    alienSpeed: number;
    moveTimer: number;
    gameOver: boolean;
    /** Accumulator for alien fire cooldown */
    fireTimer: number;
    /** Seconds until next UFO spawn */
    ufoTimer: number;
}
/**
 * Creates a classic arch-shaped bunker centered at `centerX` with its
 * base at `baseY`. The bunker is built from small 4x4 blocks.
 */
export declare function createBunker(centerX: number, baseY: number): BunkerBlock[];
export declare function createInitialState(wave?: number, rng?: Rng): GameState;
export declare function getAliveCount(aliens: Alien[]): number;
export declare function firePlayerBullet(state: GameState): GameState;
import { type Rng } from '../../protocol/rng.js';
/**
 * Advance the simulation by `dt` seconds. Mutates `state` in place and returns
 * it — the game loop owns the state object in a ref and discards the previous
 * frame, so per-tick cloning would only churn GC. Do not reuse the input
 * after calling (treat the return value as the new state).
 */
export declare function updateGame(state: GameState, dt: number, playerDx: number, rng?: Rng): GameState;
//# sourceMappingURL=engine.d.ts.map