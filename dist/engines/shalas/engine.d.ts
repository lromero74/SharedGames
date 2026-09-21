/**
 * Shalas — card game engine.
 *
 * Pure functions for game state management.
 * Layout: 6 rows on the table, dealt from a standard 52-card deck.
 *
 * Special cards:
 *   10 — Destroyer: removes itself + entire discard pile from game
 *    2 — Wildcard:  player picks reset value (A or 3+), 2 stays on discard
 *    7 — Selector:  pick any table card → discard
 *                   2-player: ALSO can push entire discard pile to opponent's hand
 *    3 — Blocker:   (2-player only) blocks the 7's discard pile push
 *    2 — also acts as 3 (blocker) or 7 (pusher) in 2-player
 *    4-of-a-kind — Wild Set: resets discard; also acts as 3 or 7 in 2-player
 *
 * Play rules:
 *   - Cards played must be equal or higher rank than top of discard
 *   - Player must maintain 3 cards in hand (draw after each card played)
 *   - Once hand + draw stack empty, play from table: Row 4 → Row 3 → Row 2
 *   - Win: clear all cards (hand + table)
 *   - Can't play (1-player): shuffle discard, give player 10 cards
 *   - Can't play (2-player): skip turn
 */
import { type Card } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
/** Ranks a wildcard-2 can be declared as (2 itself is the wildcard). Single source of truth for both UIs. */
export declare const WILD_CHOICES: number[];
export interface PairStack {
    faceDown: Card | null;
    faceUp: Card | null;
}
export type GamePhase = 'playing' | 'choose_wild' | 'choose_selector' | 'choose_seven_action' | 'block_chance' | 'won' | 'lost';
export type PlaySource = {
    type: 'hand';
    index: number;
} | {
    type: 'pairRow';
    stackIndex: number;
    card: 'faceUp' | 'faceDown';
} | {
    type: 'stackRow';
    stackIndex: number;
} | {
    type: 'secondRow';
    index: number;
};
export interface ShalasState {
    /** Row 1 (bottom): player's hand — face-up cards */
    hand: Card[];
    /** Row 2: 4 face-up cards */
    secondRow: Card[];
    /** Row 3: 4 stacks of 5 face-down cards each */
    stackRow: Card[][];
    /** Row 4: 3 stacks, each with 1 face-down + 1 face-up card */
    pairRow: PairStack[];
    /** Draw stack: remaining deck, face-down */
    drawStack: Card[];
    /** Discard pile: face-up */
    discardPile: Card[];
    /** Cards permanently removed from game (by Destroyer) */
    burned: Card[];
    /** Current game phase */
    phase: GamePhase;
    /** Status message for UI */
    message: string;
    /** 1 or 2 player mode */
    playerCount: 1 | 2;
    /** Whose turn: 0 = player, 1 = opponent */
    currentPlayer: number;
    /** Opponent's hand (2-player only) */
    opponentHand: Card[];
    /** The effective rank the next card must meet (normally top of discard) */
    effectiveRank: number;
    /** True when an Ace is the effective top — blocks Kings (except 4-of-a-kind) */
    aceOnTop: boolean;
    /** Pending 4-of-a-kind cards waiting to be played together */
    selectedCards: number[];
}
/** Create a new Shalas game — shuffle and deal into all positions. */
export declare function createShalasGame(playerCount?: 1 | 2, rng?: Rng): ShalasState;
/** Get the effective rank that the next card must meet or exceed. */
export declare function getEffectiveRank(state: ShalasState): number;
/** Check if a card can be legally played on the discard pile. */
export declare function canPlay(card: Card, state: ShalasState): boolean;
/** Determine where the player should currently play from. */
export declare function getActiveSource(state: ShalasState): 'hand' | 'pairRow' | 'stackRow' | 'secondRow' | 'none';
/** Check if the player has won (all cards cleared). */
export declare function checkWin(state: ShalasState): boolean;
/** Check if the player can play any card from their current active source. */
export declare function hasValidPlay(state: ShalasState): boolean;
/** Check if a hand contains 4-of-a-kind. */
export declare function hasFourOfAKind(cards: Card[]): boolean;
/** Get ranks that have 4-of-a-kind in the given cards. */
export declare function getFourOfAKindRanks(cards: Card[]): number[];
/** Manually draw one card from the draw stack into hand. */
export declare function drawOneCard(state: ShalasState): ShalasState;
/** Check if card indices form a consecutive ascending run (e.g., 3,4,5 or 9,10,J,Q,K). */
export declare function isConsecutiveRun(hand: Card[], indices: number[]): boolean;
/** Play one or more cards from hand by indices.
 *  Supports same-rank groups AND consecutive runs (e.g., 4,5,6,7). */
export declare function playFromHand(state: ShalasState, cardIndices: number[]): ShalasState;
/** Play the face-up card from a pair stack. */
export declare function playFromPairRow(state: ShalasState, stackIndex: number, position: 'faceUp' | 'faceDown'): ShalasState;
/** Play the top card from a face-down stack (Row 3). */
export declare function playFromStackRow(state: ShalasState, stackIndex: number): ShalasState;
/** Play a card from Row 2 (4 face-up cards). */
export declare function playFromSecondRow(state: ShalasState, cardIndex: number): ShalasState;
/** Complete the wildcard choice — set effective rank.
 *  If the chosen rank is 7 (Selector) or 10 (Destroyer), the 2 also
 *  triggers that card's special ability. */
export declare function chooseWildValue(state: ShalasState, rank: number): ShalasState;
/** Complete the 7 selector — pick a table card to move to discard. */
export declare function chooseSelectorTarget(state: ShalasState, source: PlaySource): ShalasState;
/** Handle the 7's choice in 2-player: pick a table card or push the discard pile. */
export declare function chooseSevenAction(state: ShalasState, action: 'pick_table' | 'push_discard'): ShalasState;
/** Block the discard pile push with a 3, 2 (wildcard), or 4-of-a-kind.
 *  Called by the defender during block_chance phase.
 *  cardIndices: indices in the defender's hand (state.hand after applyAsPlayer). */
export declare function blockPush(state: ShalasState, cardIndices: number[]): ShalasState;
/** Defender accepts the discard pile push — entire pile goes to their hand.
 *  Called by the defender during block_chance phase. */
export declare function acceptPush(state: ShalasState): ShalasState;
/** Handle "can't play" scenario. */
export declare function cantPlay(state: ShalasState, rng?: Rng): ShalasState;
/** Apply an engine action from the perspective of a given player.
 *  Player 0 uses state directly; player 1 swaps hand/opponentHand first. */
export declare function applyAsPlayer(state: ShalasState, playerIndex: number, action: (s: ShalasState) => ShalasState): ShalasState;
/** Get display name for a rank. */
export declare function rankName(rank: number): string;
//# sourceMappingURL=engine.d.ts.map