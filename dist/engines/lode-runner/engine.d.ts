/**
 * Lode Runner game engine — pure functions, no React dependencies.
 *
 * Classic puzzle-platformer: collect all gold, dig holes to trap guards,
 * escape via hidden ladder at the top once all gold is collected.
 */
export declare const COLS = 28;
export declare const ROWS = 16;
export declare const CELL = 24;
export declare const GAME_WIDTH: number;
export declare const GAME_HEIGHT: number;
export { TOTAL_LEVELS } from './levels.js';
/** How long a brick takes to fill back in (seconds) */
export declare const BRICK_FILL_TIME = 1.5;
export declare enum Tile {
    Empty = ".",
    Brick = "B",
    Solid = "S",
    Ladder = "H",
    Bar = "-",
    Gold = "G",
    Player = "P",
    Enemy = "E",
    Hidden = "T",
    Trap = "X"
}
export interface Input {
    left: boolean;
    right: boolean;
    up: boolean;
    down: boolean;
    digLeft: boolean;
    digRight: boolean;
}
export type AnimState = 'standing' | 'running' | 'climbing' | 'hanging' | 'falling' | 'digging';
export interface Entity {
    col: number;
    row: number;
    x: number;
    y: number;
    falling: boolean;
    facingLeft: boolean;
    animState: AnimState;
    moving: boolean;
}
export interface Player extends Entity {
    alive: boolean;
    digCooldown: number;
    invincible: number;
}
export type GuardState = 'chasing' | 'trapped' | 'climbing_out' | 'dead';
export interface Guard extends Entity {
    state: GuardState;
    trapTimer: number;
    carriesGold: boolean;
    respawnCol: number;
    respawnRow: number;
    respawnTimer: number;
}
export interface DugBrick {
    col: number;
    row: number;
    timer: number;
    phase: 'digging' | 'open' | 'filling';
}
export interface DigProjectile {
    col: number;
    row: number;
    timer: number;
    fromLeft: boolean;
}
export interface GameState {
    grid: Tile[][];
    goldMap: boolean[][];
    player: Player;
    guards: Guard[];
    dugBricks: DugBrick[];
    digProjectiles: DigProjectile[];
    goldRemaining: number;
    level: number;
    lives: number;
    score: number;
    gameOver: boolean;
    levelComplete: boolean;
    escapeRevealed: boolean;
    won: boolean;
    animTime: number;
}
export declare function loadLevel(levelNum: number): GameState;
export declare function updateGame(state: GameState, dt: number, input: Input): GameState;
export declare function nextLevel(state: GameState): GameState;
//# sourceMappingURL=engine.d.ts.map