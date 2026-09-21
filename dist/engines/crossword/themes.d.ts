/**
 * Themed word/clue banks for the daily crossword puzzle generator.
 *
 * 100 themes with ~40 words each. Words are UPPERCASE.
 * The generator selects a theme per day and picks words based on difficulty.
 */
export interface ThemeEntry {
    word: string;
    clue: string;
}
export type ThemeBank = Record<string, ThemeEntry[]>;
export declare const CROSSWORD_THEMES: ThemeBank;
//# sourceMappingURL=themes.d.ts.map