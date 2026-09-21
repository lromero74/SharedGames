/**
 * Mahjong Solitaire engine — pure logic, no React.
 *
 * Handles tile placement, free-tile detection, matching,
 * and game state management. Seams vs the ZenithGrid original:
 * - Layouts and tile art are host content. `createGame` takes layout
 *   positions plus the host's tile definitions (only `id`/`matchGroup`
 *   are read); `TilePosition` is the minimal `{row,col,layer}` shape the
 *   app's richer type satisfies structurally.
 * - Shuffles take a threaded `Rng` (the original drew global
 *   `Math.random` in a module-private helper).
 */
import { type Rng } from '../../protocol/rng.js';
export interface TilePosition {
    row: number;
    col: number;
    layer: number;
}
export interface TileDefRef {
    id: string;
    matchGroup: string;
}
export interface GameTile {
    id: number;
    tileDefId: string;
    matchGroup: string;
    row: number;
    col: number;
    layer: number;
    removed: boolean;
}
export interface GameState {
    tiles: GameTile[];
    shufflesRemaining: number;
}
/** Check if two tiles can be matched (same matchGroup, both alive, different tiles). */
export declare function canMatch(t1: GameTile, t2: GameTile): boolean;
/**
 * Check if a tile is free (can be selected).
 *
 * A tile is free if:
 * 1. No tile on top of it (overlapping on a higher layer)
 * 2. At least one side (left or right) is open
 */
export declare function isTileFree(tile: GameTile, allTiles: GameTile[]): boolean;
/** Find all matchable pairs among free tiles. Returns pairs of tile IDs. */
export declare function findAllMatches(tiles: GameTile[]): [number, number][];
/** Create a new game by assigning tiles to layout positions. */
export declare function createGame(layout: TilePosition[], tileDefs: TileDefRef[], rng?: Rng): GameState;
/** Remove a pair of matched tiles. */
export declare function removePair(tiles: GameTile[], id1: number, id2: number): GameTile[];
/** Shuffle remaining tiles in-place (re-assign tile defs to positions). */
export declare function shuffleTiles(tiles: GameTile[], rng?: Rng): GameTile[];
/** Check if the game is over (no remaining matches among free tiles). */
export declare function isGameOver(tiles: GameTile[]): boolean;
/** Check if all tiles have been removed (win). */
export declare function isGameWon(tiles: GameTile[]): boolean;
//# sourceMappingURL=engine.d.ts.map