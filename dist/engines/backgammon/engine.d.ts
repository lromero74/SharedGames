import { type Rng } from '../../protocol/rng.js';
export type Player = 'white' | 'brown';
export interface Point {
    count: number;
    player: Player | null;
}
export interface BackgammonState {
    points: Point[];
    bar: {
        white: number;
        brown: number;
    };
    borneOff: {
        white: number;
        brown: number;
    };
    dice: number[];
    usedDice: boolean[];
    currentPlayer: Player;
    gamePhase: 'rolling' | 'moving' | 'gameOver';
}
export declare function createBoard(): BackgammonState;
export declare function rollDice(rng?: Rng): number[];
export declare function canBearOff(state: BackgammonState, player: Player): boolean;
export declare function getValidMoves(state: BackgammonState, dieValue: number): {
    from: number | 'bar';
    to: number | 'off';
}[];
export declare function getFilteredMoves(state: BackgammonState): {
    from: number | 'bar';
    to: number | 'off';
    dieIndex: number;
}[];
export declare function applyMove(state: BackgammonState, from: number | 'bar', to: number | 'off', dieIndex: number): BackgammonState;
export declare function hasValidMoves(state: BackgammonState): boolean;
export declare function checkWin(state: BackgammonState): Player | null;
export declare function getAIMove(state: BackgammonState): {
    from: number | 'bar';
    to: number | 'off';
    dieIndex: number;
} | null;
//# sourceMappingURL=engine.d.ts.map