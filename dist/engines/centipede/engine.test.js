import { describe, expect, test } from 'vitest';
import { CENTIPEDE_BODY_SPRITE, CENTIPEDE_HEAD_SPRITE, MUSHROOM_SPRITE, PLAYER_SHIP_SPRITE, } from './sprites.js';
function frameSize(frame) {
    var _a, _b;
    return { width: (_b = (_a = frame[0]) === null || _a === void 0 ? void 0 : _a.length) !== null && _b !== void 0 ? _b : 0, height: frame.length };
}
describe('Centipede sprite art', () => {
    test('mushroom sprite is compact and capped', () => {
        expect(frameSize(MUSHROOM_SPRITE)).toEqual({ width: 8, height: 8 });
        expect(MUSHROOM_SPRITE[0][3]).toBe(1);
        expect(MUSHROOM_SPRITE[3][0]).toBe(1);
        expect(MUSHROOM_SPRITE[7][3]).toBe(2);
    });
    test('player ship sprite is a small dart', () => {
        expect(frameSize(PLAYER_SHIP_SPRITE)).toEqual({ width: 8, height: 8 });
        expect(PLAYER_SHIP_SPRITE[0][3]).toBe(1);
        expect(PLAYER_SHIP_SPRITE[3][0]).toBe(1);
        expect(PLAYER_SHIP_SPRITE[3][7]).toBe(1);
    });
    test('centipede sprites read as an insect chain', () => {
        expect(frameSize(CENTIPEDE_HEAD_SPRITE)).toEqual({ width: 8, height: 8 });
        expect(frameSize(CENTIPEDE_BODY_SPRITE)).toEqual({ width: 8, height: 8 });
        expect(CENTIPEDE_HEAD_SPRITE[1][1]).toBe(1);
        expect(CENTIPEDE_HEAD_SPRITE[7][1]).toBe(1);
        expect(CENTIPEDE_BODY_SPRITE[1][1]).toBe(1);
        expect(CENTIPEDE_BODY_SPRITE[6][6]).toBe(1);
    });
});
//# sourceMappingURL=engine.test.js.map