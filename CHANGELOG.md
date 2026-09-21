# Changelog

## [Unreleased]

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
