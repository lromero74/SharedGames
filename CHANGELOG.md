# Changelog

## [Unreleased]

## [v1.10.1] - 2026-12-23

### Fixed

- Export `mountGame` to hosts as the `shared-games/mount` subpath
  (it was only reachable by relative in-repo import, so installed
  hosts could not resolve it). Pinned by a self-reference import
  test in `mountgame.test.mjs`.

## [v1.10.0] - 2026-12-22

### Added

- Pluggable presentation pilot (war): `mountGame(el, { gameId })` registry
  plus `surface.js` core (`mountSurface`/`createTableCore`) let hosts embed
  the polished table chromelessly; the demo shell delegates to the same
  core, war view is mount-agnostic with per-mount classes and self-loaded
  `view.css`, shared CSS scoped under `.sg-table`. Outcome sink unchanged
  (at-most-once, `MatchResult` + `sharedgames:gameover`). See
  `docs/HOST_CONTRACT.md` §7.

- Generic host outcome contract: engines report a canonical `MatchResult`
  via `buildMatchResult(state, appId, seats)` (war added; spades and
  space-invaders already had it), the Table Lab shell delivers it
  at-most-once per deal with `dealId`/`finishedAt` envelope to
  `layout.onGameOver` and a `sharedgames:gameover` DOM event, and
  abandon-without-finish reports nothing. Normative doc:
  `docs/HOST_CONTRACT.md`; agent don't-break rules: `AGENTS.md`.

## [v1.8.0] - 2026-12-20

### Added

- Shalas shows pairs, blind stacks and singles in the order described in
  the manual, with the active row highlighted and draw and discard piles alongside.
- War shows both players’ decks, their current sizes and the cards at stake.
- Shared deck stacks and pile counts make remaining cards easier to track
  across draw, matching and casino games.

### Fixed

- Hovering over a card keeps its face or patterned back visible.

## [v1.7.1] - 2026-12-20

### Fixed

- npm packages now include compiled engines, declarations, card manuals
  and browser table assets. CI checks the packed file list after building.

## [v1.7.0] - 2026-12-20

### Added

- Full-screen Card Room with 21 local games, themed tables, adjustable
  lighting, illustrated manuals, paced opponents and optional solo hints.
- Shared exports for the table, styles and game manuals. Bridge clients
  can advance the auction from an AI opening seat.
- Memory board sizes, local progress and personal bests, difficulty
  controls for Blackjack, Speed and Spoons, and illustrated poker hands.

### Fixed

- The table keeps its size as controls change. Solitaire distinguishes
  stock, recyclable waste and an empty slot. Cribbage opponents now
  open pegging when the human deals.

## [v1.6.0] - 2026-09-21

### Added

- Space-invaders pixel-sprite tables extracted with their sprite-art
  tests (`engines/space-invaders/sprites.ts`).
- Phase 6 decision log (`DECISIONS.md`): per-game adoption record
  (source, variants, drift fixed, parity status).

## [v1.5.0] - 2026-09-21

### Added

- Canonical multi-seat canasta VS engine (`engines/canasta/
  multiplayer.ts`), merged from the ZenithGrid `CanastaVsEngine`:
  same 2-human + 2-AI flow with humans sharing team 0 (proven by a
  differential parity test that holds both in lockstep over scripted
  rounds), plus an optional threaded RNG on `createVsCanastaGame`.
- Team-independent canasta helpers (`naturalRank`, `countWilds`,
  `countNaturals`, `totalPoints`, `sortHand`, `isValidMeldAddition`,
  `updateMeldStatus`, `nextPlayer`) are now exported from the base
  engine and reused by the VS engine — one implementation, so the two
  modes cannot drift on rules.

## [v1.4.0] - 2026-09-21

### Added

- Canonical multi-seat blackjack VS engine (`engines/blackjack/
  multiplayer.ts`), merged from the ZenithGrid `blackjackVsEngine`:
  same 2-human + dealer flow and settlement (proven by a differential
  parity test that holds both in lockstep over scripted rounds), plus
  an optional threaded RNG on `createVsGame`/`vsDeal`. No insurance
  phase, matching the VS original.

## [v1.3.0] - 2026-09-21

### Added

- Wave 2 strangler extractions (engines + ported tests + seeded-rng
  seams, same convention as Wave 1): blackjack, canasta, chess, euchre,
  bridge, texas-holdem, cribbage, rummy-500, dino-runner, centipede,
  lode-runner, crossword. All 41 ZenithGrid games are now canonical in
  this package.
- New coverage the originals lacked: blackjack scoring/shoe/bet flow,
  lode-runner level-load/step smoke. Leftover ZenithGrid-local suites
  moved upstream: spades blind-nil bidding, space-invaders update loop.
- Shared card-deck helpers in `utils`: `createDoubleDeck` (canasta),
  `createEuchreDeck`, exported `SUITS`.
- Companion data modules shipped with their engines: centipede pixel
  sprites, lode-runner level table, crossword theme bank.
- Engines with pre-existing randomness seams ported verbatim:
  dino-runner per-subsystem RNG streams, crossword daily-seed PRNG
  (daily grids stay bit-for-bit stable).

## [v1.2.1] - 2026-09-21

### Fixed

- Complete the v1.2.0 `dist/` (the Wave 1 engine builds were left
  uncommitted, so git installs of v1.2.0 missed the new subpaths).
  Prefer v1.2.1 for all Wave 1 consumers.
- `dist:check` now also fails on untracked files under `dist/` — `git
  diff` alone cannot see them, which is how the incomplete `dist`
  slipped through.

## [v1.2.0] - 2026-09-21

### Added

- Wave 1 strangler extractions (engines + ported tests + seeded-rng seams;
  word lists, puzzle banks, layouts, and tile art stay host-side as
  content): hangman, snake, nonogram, memory, tic-tac-toe, wordle,
  minesweeper, mahjong, twenty-forty-eight, ultimate-tic-tac-toe,
  video-poker, connect-four, war, freecell, sudoku, solitaire,
  crazy-eights, speed.
- New coverage the originals lacked: video-poker full pay-table evaluation
  + deal/draw flow, freecell deal shape + move rules, crazy-eights deal
  shape + play rules, seeded determinism for every threaded shuffle/deal.
- Canonical card display helpers in `utils` (`getCardColor`,
  `getRankDisplay`, `getSuitSymbol`, `Color`, `SUIT_SYMBOLS`), ported from
  the games card utils.
- Wave 1 convention (see PLAN.md): stateless single-player extractions
  ship engine + tests + game identity only; full `EngineSurface`s arrive
  with multiplayer or results wiring, per game.

## [v1.1.0] - 2026-09-21

### Added

- Canonical multi-seat spades engine (`createRoomGame`, `submitRoomBid`,
  `playRoomCard`, `nextRoomRound`) merging the VS multiplayer turn flow with
  the single-seat engine's heuristics; human seats and team pairing are
  configuration (defaults match the ZenithGrid VS shape).
- Room surface (`roomRulesVersion` 2, `roomLegalActions`, `applyRoomAction`,
  `spadesRoomEngine`): humans choose freely, AI seats expose exactly the host
  policy move `HostRoom.runAiSeat` executes (non-policy AI intents rejected).
- Shared round scorer (`scoreSpadesRound`) used by both spades engines.
- `HostRoom.setState` so hosts can deal the next round through the engine.
- Differential parity vs the vendored VS original (4 seeds x 2 lockstep
  rounds, nil + blind nil) and a headless 2-human + 2-AI room match in both
  vitest and the plain-node smoke.

### Fixed

- Room AI partner awareness keys off the configured teams; the VS original's
  hardcoded `(current+2)%4` named the wrong seat for adjacent-team pairings
  and wasted trumps on a winning partner.
- Room blind-nil bids require the `blindNil` variant flag (the VS original
  always allowed them).

## [v1.0.2] - 2026-09-20

### Fixed

- Commit  so git installs work with zero lifecycle scripts (npm v11 holds  pending approval); CI fails if committed  goes stale.

## [v1.0.1] - 2026-09-20

### Added

- Re-export engine modules from surface indexes for thin-consumer shims.

## [v1.0.0] - 2026-09-20

### Added

- Package scaffold: framework-free TypeScript library (`shared-games`).
- Protocol contracts: `Rng` (seedable `mulberry32`), `NetTransport`,
  `HostRoom` (host-authoritative referee with intent validation,
  per-guest sanitized views, resync snapshots), `MatchResult` event,
  variant registry (`VARIANTS`), uniform engine surface.
- Shared card utils: `sortHand` (ace-high flag), `shuffleDeck` (injected
  RNG), deck creation.
- CI: typecheck + vitest + plain-node parity smoke.
