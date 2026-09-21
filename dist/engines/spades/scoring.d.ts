export interface SpadesRoundScore {
    bids: [number, number, number, number];
    /** True per seat bidding blind nil (worth double). */
    blindSeats: boolean[];
    tricksTaken: number[];
    teams: [[number, number], [number, number]];
    teamScores: [number, number];
    teamBags: [number, number];
}
export declare function scoreSpadesRound(input: SpadesRoundScore): {
    teamScores: [number, number];
    teamBags: [number, number];
};
//# sourceMappingURL=scoring.d.ts.map