/**
 * Plinko game physics engine — deterministic ball-drop simulation.
 *
 * Handles peg layout generation, ball physics, collision detection/resolution,
 * multiplier configuration, and slot mapping.
 *
 * Seam vs the ZenithGrid original: peg-collision deflection takes a
 * threaded `Rng` (the original drew global `Math.random` for direction
 * and magnitude).
 */
import { type Rng } from '../../protocol/rng.js';
export declare const GRAVITY = 0.075;
export declare const RESTITUTION = 0.75;
export declare const DAMPING = 0.85;
export declare const PEG_RADIUS = 5;
export declare const BALL_RADIUS = 8;
export declare const PEG_ROWS = 10;
export declare const BOARD_WIDTH = 400;
export declare const BOARD_HEIGHT = 500;
export declare const SLOT_COUNT = 13;
export type RiskLevel = 'low' | 'medium' | 'high';
export type PegLayout = 'classic' | 'pyramid';
export interface Peg {
    x: number;
    y: number;
    row: number;
    /** If present, peg is an angled rail from (x,y) to (railEndX,railEndY) */
    railEndX?: number;
    railEndY?: number;
}
export interface Ball {
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    bet: number;
}
/**
 * Generate a peg layout with the given style.
 *
 * Vertical spacing is calculated so the gap between the last peg row
 * and the separator row (at BOARD_HEIGHT - 5) equals the gap between
 * regular peg rows — i.e., PEG_ROWS intervals from startY to separatorY.
 *
 * - classic: Pegs aligned with slot positions — even rows have SLOT_COUNT pegs
 *   at slot centers, odd rows have SLOT_COUNT+1 pegs at slot boundaries
 *   (including edges at x=0 and x=BOARD_WIDTH to prevent edge sticking).
 *   Bottom row (row 9, odd) has boundary pegs; row 8 (even) has center pegs.
 * - pyramid: Fewer pegs at top, expanding toward bottom, with edge rails
 */
export declare function generatePegLayout(layout?: PegLayout): Peg[];
/**
 * Get multiplier array for a given risk level. Returns 13 symmetric values.
 */
export declare function getMultipliers(risk: RiskLevel): number[];
/**
 * Create a new ball at the given x position, released just off the top of
 * the visible board with no velocity.  Gravity alone accelerates it down
 * into the pegs.
 */
export declare function createBall(dropX: number, bet?: number): Ball;
/**
 * Apply one physics step: gravity accelerates vy, position updated by velocity.
 * Returns a new Ball (immutable).
 */
export declare function stepPhysics(ball: Ball): Ball;
/**
 * Check if a ball overlaps a peg (euclidean distance <= sum of radii).
 */
export declare function checkPegCollision(ball: Ball, peg: Peg): boolean;
/**
 * Resolve a collision with reflection physics + Galton rotation.
 *
 * Restores the v2.70.5 approach that felt like real plinko: velocity is
 * reflected off the peg surface (real bounce), then rotated by a random
 * angle in a 50/50 coin-flip direction.  This couples lateral and vertical
 * motion naturally — faster impacts produce bigger bounces.
 *
 * The 50/50 direction preserves the binomial B(10, 0.5) bell-curve
 * distribution.  Minimum speed floors prevent the ball from dying at
 * lower rows (where cumulative restitution loss would otherwise kill it).
 *
 * Physics:
 * 1. Push ball outside peg (with clearance to prevent re-collision)
 * 2. Reflect velocity along collision normal (real bounce)
 * 3. Apply restitution + damping for energy loss
 * 4. Rotate reflected velocity by 50/50 random angle (9°–30°) for Galton spread
 * 5. Energy-conserving lateral redistribution: if lateral speed is below 40%
 *    of total speed, redirect vertical energy into horizontal (never inject
 *    new energy); gravity alone handles all downward acceleration
 */
export declare function resolveCollision(ball: Ball, peg: Peg, rng?: Rng): Ball;
/**
 * Map a ball's x position to a slot index (0 to SLOT_COUNT-1), clamped.
 */
export declare function getSlotIndex(ballX: number, boardWidth: number): number;
/**
 * Check if two balls overlap (distance < 2 × BALL_RADIUS).
 */
export declare function checkBallCollision(a: Ball, b: Ball): boolean;
/**
 * Resolve elastic collision between two balls.
 * Swaps velocity components along the collision normal.
 * Returns a tuple of [updatedA, updatedB].
 */
export declare function resolveBallCollision(a: Ball, b: Ball): [Ball, Ball];
/**
 * Minimum clearance for a ball to pass between a peg and the wall.
 * Any peg closer than this to a wall becomes an angled rail deflector.
 */
export declare const WALL_RAIL_THRESHOLD: number;
/** True if this peg is an angled rail (line segment) rather than a circle. */
export declare function isRailPeg(peg: Peg): boolean;
/**
 * Check if a ball collides with a rail peg (line segment).
 * Finds the closest point on the segment and checks distance.
 */
export declare function checkRailCollision(ball: Ball, peg: Peg): boolean;
/**
 * Resolve collision with a rail peg — reflect velocity along the
 * rail's surface normal and push the ball clear.
 */
export declare function resolveRailCollision(ball: Ball, peg: Peg): Ball;
/**
 * Generate evenly spaced drop positions across the top of the board.
 */
export declare function getDropPositions(count: number): number[];
//# sourceMappingURL=engine.d.ts.map