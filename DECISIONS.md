# SharedGames Decision Log (Phase 6)

Per-game adoption record: where each canonical engine came from, what
changed in migration, and what was deliberately preserved. All 41
engines are adopted-from-zenith; none are adopted-from-job-hopper yet.

## Straightforward extractions (no behavior change)

Extracted verbatim from ZenithGrid with a threaded-RNG seam (defaults
preserve call sites) and their tests ported alongside: backgammon,
bridge, cheat, checkers, chess, connect-four, crazy-eights, cribbage,
euchre, freecell, gin-rummy, go-fish, hangman, hearts, mahjong, memory,
minesweeper, nonogram, plinko, shalas, snake, solitaire,
speed, spoons, sudoku, texas-holdem, tic-tac-toe, twenty-forty-eight,
ultimate-tic-tac-toe, video-poker, war, wordle, rummy-500.

Rummy-500 notes: ace-high and ace-low runs are both supported by the
canonical engine (verified in the ported suite); no rake variant exists
in the adopted code.

## Games with migration decisions

- **spades** — canonical multi-seat engine + room surface merged from
  the VS original (differential parity: 4 seeds x 2 lockstep rounds,
  nil + blind nil). Drift fixed in the merge: room AI partner awareness
  keys off configured teams (the original hardcoded `(current+2)%4`
  and wasted trumps on a winning partner for adjacent-team pairings);
  room blind-nil bids require the `blindNil` variant flag (the original
  always allowed them). Leftover local blind-nil suite ported upstream.
- **blackjack** — base engine extracted (Wave 2) with new coverage the
  original lacked (scoring/shoe/bet flow). VS mode merged as
  `multiplayer.ts` (differential parity: 4 seeds x 2 scripted rounds,
  full-state equality per action). Deliberately preserved VS quirks:
  no insurance phase, chips settle at payout (a `placeBet` records the
  bet; `chips` move only at payout/dealer-blackjack), and the split
  bonus lands in chips only (the payout message has no bonus slot).
- **canasta** — base engine extracted (Wave 2, 90 ported tests). VS
  mode merged as `multiplayer.ts` (differential parity: 3 seeds of
  scripted rounds). The merge exists because team mapping differs:
  base pairs 0+2 vs 1+3 while VS needs humans 0+1 on one team.
  Team-independent helpers (`naturalRank`, `countWilds`,
  `countNaturals`, `totalPoints`, `sortHand`, `isValidMeldAddition`,
  `updateMeldStatus`, `nextPlayer`) were promoted to base-engine
  exports and reused — one implementation per rule.
- **crossword** — engine + theme bank extracted (backgrounds stay in
  the app: rendering, not rules). Keeps its own mulberry32 twin
  verbatim rather than aliasing the shared PRNG, so historical
  daily-seed grids generate bit-for-bit identical puzzles (the two
  differ only for seeds ≥ 2^31).
- **dino-runner** — extracted with its pre-existing pluggable
  per-subsystem RNG streams intact (`setGameRng` /
  `setGameRngStreams` / `resetGameRng`); no second seam added.
- **lode-runner** — engine + level table extracted with new smoke
  coverage the original lacked. Preserved quirk: `loadLevel` clamps
  out-of-range numbers to the last level grid but echoes the requested
  number in `state.level`.
- **centipede / space-invaders** — engines plus their pixel-sprite
  tables extracted (renderers consume them); sprite-art tests ported
  upstream with the data.
- **bridge** — RNG threaded through the whole internal call chain
  (`dealHand`, `advanceBidding`, `makeBidInternal`/`passBidInternal`),
  not just the exported entry points, because the shuffle sits behind
  private helpers.

## Shared card helpers

`createDoubleDeck` (canasta), `createEuchreDeck`, and exported `SUITS`
moved to `utils/cards.ts` with unit tests; engines consume them
instead of local copies.

## Phase 6 deletion record (2026-09-21)

Deleted 46 ZenithGrid-local shim re-export files plus the
space-invaders local sprites module and its test (ported upstream);
70 component files now import `shared-games/engines/*` directly.
Zero gameplay changes (tsc clean, full zenith suite green). Rollback
for a bad engine remains re-pinning the dependency to the previous
tag — no code restore needed. One over-rewrite caught by tsc during
the deletion: space-invaders has its own local `./sprites` module,
which a naive basename rewrite mistook for centipede's; it was
extracted upstream instead.
