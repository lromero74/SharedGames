/**
 * Lode Runner level definitions — all 150 Classic Apple II (1983) levels.
 *
 * Grid: 28 cols x 16 rows. Each character is a tile:
 *   . = empty       B = brick (diggable)     S = solid (indestructible)
 *   H = ladder      - = bar (monkey bar)     G = gold
 *   P = player      E = enemy start          T = hidden ladder (escape)
 *   X = trap brick (looks like brick but entities fall through)
 *
 * Bottom of screen acts as floor (out-of-bounds = solid).
 * Hidden ladders (T) appear when all gold is collected.
 */
export type LevelDef = string[];
export declare const LEVELS: LevelDef[];
export declare const TOTAL_LEVELS: number;
export declare const LEVEL_NAMES: string[];
//# sourceMappingURL=levels.d.ts.map