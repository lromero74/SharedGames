/**
 * Euchre engine — pure logic, no React.
 *
 * 4 players: 2v2 partnership (You+North vs East+West).
 * 24-card deck (9-A). Trump selection via two rounds.
 * Bowers: Right bower (J of trump) = highest, Left bower (J of same color) = 2nd highest.
 */
import { type Card, type Suit } from '../../utils/cards.js';
import { type Rng } from '../../protocol/rng.js';
export { createEuchreDeck } from '../../utils/cards.js';
export type Phase = 'trumpRound1' | 'trumpRound2' | 'goAlonePrompt' | 'dealerDiscard' | 'playing' | 'trickComplete' | 'handOver' | 'gameOver';
export interface Play {
    player: number;
    card: Card;
}
export interface EuchreState {
    hands: Card[][];
    kitty: Card[];
    flippedCard: Card;
    trumpSuit: Suit | null;
    makerTeam: number | null;
    phase: Phase;
    currentPlayer: number;
    dealer: number;
    currentTrick: Play[];
    tricksTaken: number[];
    teamScores: [number, number];
    goingAlone: number | null;
    message: string;
    ledSuit: Suit | null;
}
export declare const PLAYER_NAMES: string[];
export declare const TEAM_NAMES: string[];
export declare const WINNING_SCORE = 10;
export declare function getSameColorSuit(suit: Suit): Suit;
export declare function isRightBower(card: Card, trumpSuit: Suit): boolean;
export declare function isLeftBower(card: Card, trumpSuit: Suit): boolean;
/**
 * Returns the effective suit of a card when trump is known.
 * Left bower counts as the trump suit, not its printed suit.
 */
export declare function getEffectiveSuit(card: Card, trumpSuit: Suit): Suit;
/**
 * Card strength for trick comparison.
 * Right bower=160, Left bower=150, other trump=100+rank, led suit=50+rank, off-suit=0.
 */
export declare function getCardStrength(card: Card, trumpSuit: Suit, ledSuit: Suit | null): number;
/**
 * Returns indices of cards that can be legally played.
 * Must follow led suit (using effective suit for bowers).
 * If void in led suit, all cards are playable.
 */
export declare function getPlayableCards(hand: Card[], ledSuit: Suit | null, trumpSuit: Suit): number[];
/**
 * Sort hand: trump last, grouped by suit, ascending rank within suit.
 */
export declare function sortEuchreHand(hand: Card[], trumpSuit: Suit | null): Card[];
export declare function createEuchreGame(prevState?: Partial<EuchreState>, rng?: Rng): EuchreState;
/**
 * Order up the flipped card as trump. Dealer picks up flipped card.
 * Returns new immutable state.
 */
export declare function orderUp(state: EuchreState): EuchreState;
/**
 * Pass on trump selection. Advances to next player.
 * After all 4 pass in round 1 -> trumpRound2.
 * In round 2, dealer is stuck (cannot pass — engine keeps them on trumpRound2).
 */
export declare function pass(state: EuchreState): EuchreState;
/**
 * Name a trump suit in round 2. Cannot name the flipped card's suit.
 */
export declare function nameTrump(state: EuchreState, suit: Suit): EuchreState;
/**
 * Dealer discards one card (index) after picking up the flipped card.
 * Transitions to playing phase.
 */
export declare function dealerDiscard(state: EuchreState, cardIndex: number): EuchreState;
/**
 * After trump is called, the caller decides whether to go alone.
 * If going alone, their partner sits out the hand.
 * Transitions to dealerDiscard (if round 1) or playing (if round 2).
 */
export declare function setGoingAlone(state: EuchreState, alone: boolean): EuchreState;
/**
 * Returns the partner of a given player.
 */
export declare function partnerOf(player: number): number;
/**
 * AI decides whether to go alone. Goes alone with both bowers + at least one other trump.
 */
export declare function aiShouldGoAlone(hand: Card[], trumpSuit: Suit): boolean;
/**
 * Play a card at the given hand index for the current player.
 * Validates follow-suit rules. Returns same state ref if invalid.
 * Does NOT auto-advance AI — the React component drives AI turns via advanceAi().
 */
export declare function playCard(state: EuchreState, cardIndex: number): EuchreState;
/**
 * Advance one AI turn. Returns updated state.
 * Called repeatedly by the React component with timeouts.
 * Skips partner if going alone.
 */
export declare function advanceAi(state: EuchreState): EuchreState;
export declare function nextHand(state: EuchreState): EuchreState;
/**
 * AI decides whether to order up (round 1).
 * Orders up with 3+ cards of trump suit (counting bowers).
 */
export declare function aiShouldOrderUp(hand: Card[], flippedSuit: Suit): boolean;
/**
 * AI auto-plays trump selection. Called by the React component.
 * Returns updated state after AI players act in trump selection phases.
 */
export declare function aiTrumpSelection(state: EuchreState): EuchreState;
/**
 * AI dealer discards weakest non-trump card.
 */
export declare function aiDealerDiscard(state: EuchreState): EuchreState;
//# sourceMappingURL=engine.d.ts.map