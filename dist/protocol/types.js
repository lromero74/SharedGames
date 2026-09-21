/**
 * Shared multiplayer + results contracts. Host apps implement the
 * transport; games implement the engine surface; `HostRoom` referees.
 */
/** Registry of known rule variants per game. `createGame` rejects unknown flags. */
export const VARIANTS = {
    spades: [{ flag: 'blindNil', label: 'Blind nil bidding' }],
    'rummy-500': [{ flag: 'classicRake', label: 'Classic rake rules' }],
};
//# sourceMappingURL=types.js.map