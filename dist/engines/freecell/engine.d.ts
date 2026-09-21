/**
 * Freecell engine — pure logic, no React.
 *
 * All 52 cards dealt face-up across 8 columns.
 * 4 free cells for temporary storage, 4 foundations built up by suit.
 */
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export interface FreecellState {
    tableau: Card[][];
    foundations: Card[][];
    freecells: (Card | null)[];
    moves: number;
}
export declare function dealFreecell(rng?: Rng): FreecellState;
export declare function canMoveToFoundation(card: Card, foundation: Card[]): boolean;
export declare function canMoveToTableau(card: Card, column: Card[]): boolean;
/** Max cards that can be moved as a stack. */
export declare function maxMovableCards(state: FreecellState): number;
export declare function moveToFreecell(state: FreecellState, fromCol: number): FreecellState | null;
export declare function moveFromFreecell(state: FreecellState, cellIdx: number, toDest: 'tableau' | 'foundation', destIdx: number): FreecellState | null;
export declare function moveTableauToFoundation(state: FreecellState, fromCol: number): FreecellState | null;
export declare function moveTableauStack(state: FreecellState, fromCol: number, cardIdx: number, toCol: number): FreecellState | null;
export declare function checkWin(state: FreecellState): boolean;
export interface FreecellHint {
    type: 'tableau-to-foundation' | 'freecell-to-foundation' | 'tableau-to-tableau' | 'to-freecell';
    fromCol?: number;
    fromCell?: number;
    toCol?: number;
}
export declare function getHint(state: FreecellState): FreecellHint | null;
//# sourceMappingURL=engine.d.ts.map