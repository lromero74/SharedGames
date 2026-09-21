/**
 * crossword surface: game identity + function barrel, including the theme
 * bank the generator consumes.
 *
 * Seam note: the engine keeps its own `createSeededRng` (a mulberry32
 * twin) verbatim rather than aliasing the shared one, so historical
 * daily-seed puzzles generate bit-for-bit identical grids.
 */
export const gameId = 'crossword';
export const rulesVersion = 1;
export * from './engine.js';
export * from './themes.js';
//# sourceMappingURL=index.js.map