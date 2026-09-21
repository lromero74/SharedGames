/**
 * Solitaire (Klondike) engine — pure logic, no React.
 *
 * All functions are pure and return new objects (never mutate).
 */
export { createDeck, shuffleDeck, getCardColor, getRankDisplay, getSuitSymbol, type Suit, type Color, type Card, } from '../../utils/cards.js';
import type { Card } from '../../utils/cards.js';
export interface SolitaireState {
    tableau: Card[][];
    foundations: Card[][];
    stock: Card[];
    waste: Card[];
    moves: number;
}
export declare function deal(deck: Card[]): SolitaireState;
export declare function canMoveToTableau(card: Card, targetPile: Card[]): boolean;
export declare function canMoveToFoundation(card: Card, foundation: Card[]): boolean;
export declare function moveToTableau(state: SolitaireState, fromType: 'tableau' | 'waste', fromIndex: number, toIndex: number, count: number): SolitaireState;
export declare function moveToFoundation(state: SolitaireState, fromType: 'tableau' | 'waste', fromIndex: number, foundationIndex: number): SolitaireState;
export declare function drawFromStock(state: SolitaireState): SolitaireState;
export interface Hint {
    type: 'waste-to-foundation' | 'waste-to-tableau' | 'tableau-to-foundation' | 'tableau-to-tableau' | 'draw-stock';
    fromPile?: number;
    fromCard?: number;
    toPile?: number;
}
/**
 * Find the best available move. Returns null when no moves remain.
 *
 * Priority: foundation moves > tableau-to-tableau (exposing hidden cards) >
 * waste-to-tableau > draw from stock / recycle waste.
 */
export declare function getHint(state: SolitaireState): Hint | null;
export declare function checkWin(state: SolitaireState): boolean;
export declare function canAutoComplete(state: SolitaireState): boolean;
export declare function autoComplete(state: SolitaireState): SolitaireState;
//# sourceMappingURL=engine.d.ts.map