import { describe, test, expect } from 'vitest';
import { mulberry32 } from '../../protocol/rng.js';
import { applyAction, buildMatchResult, createGame, invadersEngine, isGameOver, legalActions, sanitizeForGuest, } from './index.js';
describe('invaders surface', () => {
    test('continuous-input game exposes no discrete intents', () => {
        const s = createGame(mulberry32(3));
        expect(legalActions(s, 'seat:0')).toEqual([]);
        expect(applyAction(s)).toBe(s);
        expect(isGameOver(s)).toBe(false);
    });
    test('buildMatchResult reports the score for the single seat', () => {
        const s = { ...createGame(mulberry32(3)), score: 1230 };
        const result = buildMatchResult(s, 'job-hopper', [{ ref: 'host', kind: 'human' }]);
        expect(result).toMatchObject({
            gameId: 'space-invaders',
            appId: 'job-hopper',
            seats: [{ ref: 'host', kind: 'human', placement: 1, score: 1230 }],
        });
    });
    test('no hidden information: sanitize is identity', () => {
        const s = createGame(mulberry32(3));
        expect(sanitizeForGuest(s, 'anyone')).toBe(s);
    });
    test('surface object satisfies the engine contract', () => {
        expect(invadersEngine.gameId).toBe('space-invaders');
        expect(invadersEngine.rulesVersion).toBe(1);
    });
});
//# sourceMappingURL=surface.test.js.map