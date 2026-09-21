# Changelog

## [Unreleased]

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
