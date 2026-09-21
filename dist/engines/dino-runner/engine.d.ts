/**
 * Dino Runner game engine — pure functions, no React dependencies.
 *
 * Pixel-art endless runner inspired by Chrome's T-Rex game.
 * All game logic is pure: no side effects, no canvas references, fully testable.
 */
export interface DinoState {
    x: number;
    y: number;
    vy: number;
    ducking: boolean;
    dead: boolean;
    frame: number;
}
export type ObstacleType = 'cactus-small' | 'cactus-tall' | 'cactus-group' | 'pterodactyl';
export interface Obstacle {
    type: ObstacleType;
    x: number;
    y: number;
    frame: number;
    scored?: boolean;
}
export interface Cloud {
    x: number;
    y: number;
    speed: number;
    spriteIndex: number;
    scale: number;
}
export interface Star {
    x: number;
    y: number;
    speed: number;
    size: number;
}
export interface GroundParticle {
    x: number;
    y: number;
    size: number;
    layer: number;
    bright: boolean;
}
export interface InputState {
    jump: boolean;
    duck: boolean;
}
export interface Hitbox {
    x: number;
    y: number;
    w: number;
    h: number;
}
export type WeatherType = 'none' | 'rain' | 'thunderstorm' | 'sandstorm' | 'meteor-shower' | 'snowstorm';
export interface WeatherParticle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    depth: number;
}
export interface MeteorImpact {
    x: number;
    y: number;
    age: number;
    maxAge: number;
    size: number;
}
export interface StormCloud {
    x: number;
    y: number;
    w: number;
    h: number;
    speed: number;
    spriteIndex: number;
}
export interface WeatherState {
    type: WeatherType;
    timer: number;
    intensity: number;
    particles: WeatherParticle[];
    lightning: number;
    stormClouds: StormCloud[];
    impacts: MeteorImpact[];
    windStrength: number;
}
export interface BiomeLayer {
    heights: number[];
    dayColor: string;
    nightColor: string;
    step: number;
}
export interface Biome {
    name: string;
    far: BiomeLayer;
    mid: BiomeLayer;
    near: BiomeLayer;
    groundDay: string;
    groundNight: string;
    accentDay: string;
    accentNight: string;
    lineDay: string;
    lineNight: string;
    obsOutlineDay: string;
    obsOutlineNight: string;
    obsFillDay: string;
    obsFillNight: string;
}
export interface ScorePopup {
    x: number;
    y: number;
    text: string;
    age: number;
    maxAge: number;
}
export interface ParallaxState {
    biomeIndex: number;
    prevBiomeIndex: number;
    transitionProgress: number;
    farOffset: number;
    midOffset: number;
    nearOffset: number;
    nextBiomeScore: number;
}
export interface GameState {
    dino: DinoState;
    obstacles: Obstacle[];
    clouds: Cloud[];
    stars: Star[];
    ground: {
        offset: number;
        particles: GroundParticle[];
    };
    score: number;
    highScore: number;
    speed: number;
    phase: 'waiting' | 'playing' | 'dead';
    nightMode: boolean;
    nightTransition: number;
    frameCount: number;
    nextObstacleDistance: number;
    milestoneFlash: number;
    weather: WeatherState;
    nextWeatherCheck: number;
    parallax: ParallaxState;
    scorePopups: ScorePopup[];
    rhythmMode: boolean;
    rhythmQueue: number[];
}
/** Set all RNG streams to the same function (single-player / unseeded). */
export declare function setGameRng(rng: () => number): void;
/**
 * Set independent RNG streams per subsystem (multiplayer sync-safe).
 * Each stream is seeded independently so conditional consumption in one
 * subsystem can't desync another.
 */
export declare function setGameRngStreams(streams: {
    obstacle: () => number;
    weather: () => number;
    cosmetic: () => number;
}): void;
/** Reset all RNG streams to default Math.random. */
export declare function resetGameRng(): void;
export declare const CANVAS_WIDTH = 600;
export declare const CANVAS_HEIGHT = 200;
export declare const PIXEL_SCALE = 3;
export declare const GROUND_Y: number;
export declare const GRAVITY = 0.6;
export declare const JUMP_VELOCITY = -11;
export declare const HOLD_GRAVITY_FACTOR = 0.6;
export declare const INITIAL_SPEED = 2.5;
export declare const SPEED_INCREMENT = 0.001125;
export declare const MAX_SPEED = 6;
export declare const MIN_OBSTACLE_GAP = 300;
export declare const NIGHT_TOGGLE_INTERVAL = 4500;
export declare const NIGHT_TRANSITION_FRAMES = 3600;
export declare const PTERO_MIN_SCORE = 300;
export declare const MILESTONE_INTERVAL = 100;
export declare const HITBOX_INSET = 0.8;
export declare const DINO_X = 50;
export declare const WEATHER_MIN_SCORE = 600;
export declare const WEATHER_CHECK_INTERVAL = 1200;
export declare const WEATHER_DURATION_MIN = 1200;
export declare const WEATHER_DURATION_MAX = 3600;
export declare const WEATHER_RAMP_FRAMES = 300;
export declare const WEATHER_CHANCE = 0.2;
export declare const BIOME_CHANGE_MIN = 300;
export declare const BIOME_CHANGE_MAX = 900;
export declare const BIOME_TRANSITION_FRAMES = 180;
export declare const OBSTACLE_BONUS: Record<ObstacleType, number>;
export declare const WEATHER_SCORE_MULT: Record<WeatherType, number>;
/** Get current score multiplier (scales with weather intensity). */
export declare function getWeatherMultiplier(weather: WeatherState): number;
export declare const FAR_SPEED = 0.12;
export declare const MID_SPEED = 0.3;
export declare const NEAR_SPEED = 0.55;
export declare const GROUND_LAYER_SPEEDS: number[];
export declare const BIOMES: Biome[];
export declare const PALETTE: Record<number, string>;
/** Dino run frame 1 — right leg forward (10w x 12h) */
export declare const DINO_RUN1: number[][];
/** Dino run frame 2 — left leg forward (10w x 12h) */
export declare const DINO_RUN2: number[][];
/** Dino jump — legs tucked (10w x 12h) */
export declare const DINO_JUMP: number[][];
/** Dino duck frame 1 (14w x 7h) */
export declare const DINO_DUCK1: number[][];
/** Dino duck frame 2 (14w x 7h) */
export declare const DINO_DUCK2: number[][];
/** Dino dead — X-eyes (10w x 12h) */
export declare const DINO_DEAD: number[][];
/** Cactus small (5w x 10h) */
export declare const CACTUS_SMALL: number[][];
/** Cactus tall (5w x 14h) */
export declare const CACTUS_TALL: number[][];
/** Cactus group — cluster of 3 (11w x 10h) */
export declare const CACTUS_GROUP: number[][];
/** Pterodactyl wing up (12w x 8h) */
export declare const PTERO_UP: number[][];
/** Pterodactyl wing down (12w x 8h) */
export declare const PTERO_DOWN: number[][];
/**
 * Cloud sprites — all pixel art. Regular clouds use palette color 4 (white).
 * Weather clouds use indexed tones: rain 2-tone (1=body, 2=shadow),
 * storm 3-tone (1=highlight, 2=body, 3=dark underside).
 */
export declare const WEATHER_CLOUD_SCALE = 4;
export declare const CLOUD_SPRITES: number[][][];
export declare const RAIN_CLOUD_SPRITES: number[][][];
export declare const STORM_CLOUD_SPRITES: number[][][];
export declare function getSpriteSize(sprite: number[][]): {
    w: number;
    h: number;
};
/** Get the right dino sprite for the current state. */
export declare function getDinoSprite(dino: DinoState): number[][];
/** Get the right pterodactyl sprite for animation frame. */
export declare function getPteroSprite(frame: number): number[][];
/** Get obstacle sprite by type. */
export declare function getObstacleSprite(obs: Obstacle): number[][];
/** Get the inset hitbox for collision detection (80% of visual size). */
export declare function getHitbox(x: number, y: number, w: number, h: number): Hitbox;
/** Get the dino hitbox in canvas pixels. */
export declare function getDinoHitbox(dino: DinoState): Hitbox;
/** Get an obstacle hitbox in canvas pixels. */
export declare function getObstacleHitbox(obs: Obstacle): Hitbox;
/** Check if two hitboxes overlap. */
export declare function hitboxesOverlap(a: Hitbox, b: Hitbox): boolean;
/** Check if the dino collides with an obstacle. */
export declare function checkCollision(dino: DinoState, obstacle: Obstacle): boolean;
/** BPM scaling: mirrors useGameMusic.ts formula so beat gaps stay in sync with music. */
export declare function getCurrentBPM(speed: number): number;
/**
 * Compute AI input for auto-play. Physics-based trajectory prediction.
 *
 * Strategy:
 * 1. Precompute frame-based danger zones for ALL obstacles.
 * 2. Use actual hitbox math to determine: can we stand? duck? or must jump?
 * 3. For jumps: simulate trajectories with varying hold durations, pick minimum.
 * 4. In air: hold jump only if releasing would collide AND holding wouldn't.
 */
export declare function computeAutoInput(state: GameState): InputState;
export declare function createGame(highScore: number, rhythmMode?: boolean): GameState;
export declare function update(state: GameState, input: InputState): GameState;
//# sourceMappingURL=engine.d.ts.map