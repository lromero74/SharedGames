/**
 * canasta surface: game identity + function barrel, including the
 * canonical multi-seat VS engine (`multiplayer.ts`, merged from the
 * ZenithGrid `CanastaVsEngine` — same 2-human + 2-AI flow and team
 * mapping, proven by the differential parity test in `parity/`).
 *
 * The VS turn flow lives in `multiplayer.ts` because its team mapping
 * (humans 0+1 vs AI 2+3) differs from the base engine (`player % 2`);
 * every team-independent helper (meld validation, scoring, sorting) is
 * shared from `engine.ts`, so the two modes cannot drift on rules.
 */
export declare const gameId = "canasta";
export declare const rulesVersion = 1;
export * from './engine.js';
export * from './multiplayer.js';
//# sourceMappingURL=index.d.ts.map