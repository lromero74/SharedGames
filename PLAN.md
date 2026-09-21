# SharedGames — one source of truth for all game implementations

## Goal

Extract the best single implementation of every game into a dedicated
`SharedGames` repository as a framework-free TypeScript package, so that
ZenithGrid (React + Vite) and job-hopper (static HTML + vanilla JS, esbuild
IIFE bundle) both consume the same engines, the same multiplayer protocol,
and the same match-result events — ending the current port-and-diverge cycle.
Per-app UI, auth, transport, perk awarding, and leaderboard storage stay in
each host app behind small adapters.

## Success Criteria

- One canonical engine per game lives in `SharedGames`; no game logic is
  copy-pasted between the three repos, and each migrated game documents
  which ideas were adopted from each app's implementation.
- Both apps run at least two pilot games fully from the shared package with
  no unplanned behavior changes (existing suites green, parity tests
  green; intentional merge changes are changelogged per app).
- A multiplayer game works in both apps over their existing transports with
  no transport code in the shared package.
- A match win in either app can flow into that app's leaderboard/perks
  through one shared `MatchResult` event (job-hopper's `game_perks` and
  ZenithGrid's scores both fed by adapters, not by game code).
- Versioned releases (`vX.Y.Z` tags); either app can pin, upgrade, or roll
  back the games independently of the other.

## Context And Current Facts

- **ZenithGrid** (`/Users/louis/RomeroTechSolutions/zenith-grid`,
  repo `lromero74/ZenithGrid`): 41 games under
  `frontend/src/pages/games/components/games/`. Engines are pure
  TypeScript (no DOM/React), React UIs on top, shared `utils/cardUtils.ts`,
  `components/HelpModal.tsx`, `GameLayout`, hooks (`useGameScores`),
  audio. Tests: vitest colocated `*.test.ts`. Multiplayer is
  host-authoritative over `frontend/src/services/gameSocket.ts`
  (`game:action` with game-specific payloads, `state_sync` broadcasts).
  Scores persist per-user in localStorage (`zenith-games-u<id>-` prefix).
  Engines are consistently the better implementations (cleaner rules
  adherence, e.g. per-player meld ownership in Rummy 500).
- **job-hopper** (`/Users/louis/RomeroTechSolutions/job-hopper`, repo
  `lromero74/job-hopper`): static HTML + vanilla JS frontend, Python
  backend. `frontend/cardgames/` is a TypeScript package
  (`saltavidas-cardgames`, esbuild IIFE → committed
  `frontend/js/cardgames.bundle.js`) whose engines are hand ports of
  ZenithGrid's — already diverged (e.g. job-hopper Rummy 500 plays 13-card
  hands with a rake rule and different ace values; ZenithGrid plays 7-card
  hands). Multiplayer (`frontend/js/mp_*.js`) is host-authoritative vanilla
  JS over the app's table scaffolding, tested with plain node `.mjs`
  scripts. Backend `game_perks` module advertises per-game perks
  (1st/2nd/3rd magnitudes), keeps standings, enforces `MIN_MATCHES`, and
  serves `/api/games/leaderboard` (per-game standings + viewer's perks).
- **SharedGames** (`/Users/louis/RomeroTechSolutions/SharedGames`): empty
  folder, reserved for the new repo. No code, no git history yet.
- Live precedent for sharing: `astroAssaultUI.ts` already wraps a file
  literally named `zenithSpaceInvadersEngine` — a vendored copy, i.e. the
  divergence problem in miniature.

## Constraints And Non-goals

- The shared package MUST be framework-free: pure TypeScript, zero runtime
  dependencies, no DOM/React/Vite/esbuild specifics. Both consumers (Vite
  bundling and esbuild IIFE) already handle this shape.
- No shared UI components (React vs vanilla DOM cannot share), no auth, no
  transport implementations, no audio/assets, no perk awarding, no
  leaderboard storage in the package.
- Engines never own clocks or randomness: they receive `dt` and an injected
  `Rng` (seedable) so parity tests and headless matches are deterministic.
  `Math.random`/`Date.now` inside an engine is a defect.
- Engine state must stay plain JSON-serializable data (no class instances,
  `Map`/`Set`, or function refs): states cross the wire in `state_sync`,
  freeze into parity fixtures, and hash into digests. A non-serializable
  field breaks all three at once.
- AI opponents ship as pure functions in the package (both apps already do
  AI-fill); difficulty/behavior tuning is config, not forks.
- Rule variants between apps (rummy rake, blind-nil scoring) become explicit
  config/flags with tests — never silent forks. The package owns a variant
  registry (`VARIANTS: Record<gameId, VariantDef[]>`); `createGame` rejects
  unknown flags, so the two apps can't drift into mutually unintelligible
  "house rules" that share a name.
- Neither app may regress: existing suites stay green at every phase, and
  each migrated game ships behind a parity gate before the old code is
  removed.
- Non-goals: merging the two apps, unifying their UIs, changing either
  app's auth or deployment, backfilling historical leaderboard data,
  cross-app multiplayer rooms (a ZenithGrid player never shares a table
  with a job-hopper player; versions already differ per app by design).

## Key Decisions

1. **Package shape: one dependency-free TS library (`shared-games`).**
   Layout: `src/engines/<game>/` (state + transitions + AI). Every engine
   exposes the same surface — `gameId`, `rulesVersion`, `createGame(rng,
   config)`, `legalActions(state, playerRef)` (every intent a seat may
   send; doubles as the AI move generator and the UI's hint source),
   `isGameOver(state)`, `buildMatchResult(state)` (constructs the
   `MatchResult` event from a final state, so hosts never hand-roll
   it), and `sanitizeForGuest(state, playerRef)` — which is what lets one
   `HostRoom` and one results adapter serve all games. `HostRoom`
   rejects any guest intent not in `legalActions` and logs it: with
   perks on the line, server-side legality is anti-cheat, not polish,
   `src/protocol/` (multiplayer action schemas, `MatchResult` event,
   `NetTransport`/`HostRoom` contracts, `Rng` contract),
   `src/utils/` (cards, RNG, sorting). Emitted via `tsc` declarations plus
   an esbuild IIFE bundle — the same toolchain job-hopper's `cardgames`
   already uses — so Vite, esbuild, and plain node test scripts all
   consume it. Rejected: shared React components (job-hopper can't use
   them), git submodules (checkout drift; versioned deps are explicit).
2. **Distribution: git-tagged npm dependency, no registry account.**
   Both apps add `"shared-games": "github:lromero74/SharedGames#semver:^1.0.0"`.
   npm resolves `#semver:` ranges against repo tags exactly like registry
   deps ([npm-install docs](https://docs.npmjs.com/cli/v8/commands/npm-install/?v=true)).
   Private repo works with the existing credential helper on build machines;
   lockfiles pin exact SHAs. `dist/` is committed (npm v11 holds the
   `prepare` build script pending manual approval, so git installs must
   work with zero lifecycle scripts); CI fails via `dist:check` if
   committed `dist` goes stale. Rejected: public npm publish (unnecessary
   exposure + account overhead), vendored copies (the status quo that
   caused this), prepare-only builds (unreliable installs).
3. **Canonical engine is a best-of-both merge, seeded from ZenithGrid.**
   ZenithGrid is the starting baseline, but every game gets a comparison
   pass first and the smarter ideas from either side are merged INTO the
   canonical engine with tests — never left behind with the losing copy.
   Known examples: job-hopper Rummy 500 already credited lay-offs to
   whoever laid them (the rule ZenithGrid just adopted); job-hopper's
   multiplayer hand scorers carry exhaustive unit tests worth adopting as
   parity cases. Per-game triage: smarter idea → merge into canonical;
   genuine variant (rules players rely on) → config flag with tests;
   accidental drift → adopt canonical and note the behavior change in
   that app's changelog. The per-game decision log records what was
   adopted from each side.
4. **Multiplayer interface: host owns, package referees.**
   The package exports a transport-agnostic `NetTransport` interface
   (`send(action)`, `onAction(cb)`, `playerRef`, `isHost`) plus a
   `HostRoom` helper codifying the host-authoritative flow both apps
   already use. Four rules are load-bearing: (a) only the host executes
   the engine, including all AI seats — guests render and send intents;
   seats are declared up front as `{ ref, kind: 'human' | 'ai',
   difficulty? }`, so AI-fill is config, not special code paths;
   (b) the host sends each guest its `sanitizeForGuest` view, and a
   rejoining guest gets a fresh sanitized snapshot on demand (resync is
   just a snapshot, no separate protocol). Spectators are guests with no
   seat — `sanitizeForGuest` must handle unseated refs, seeing only what
   every player may see;
   (c) every action schema carries `gameId + rulesVersion`, so mixed-
   version rooms fail loudly instead of desyncing silently.
   `rulesVersion` bumps on any behavior-affecting engine change
   (scoring, legality, AI, RNG consumption order) and never on pure
   refactors — the parity fixtures enforce the distinction. ZenithGrid
   adapts `gameSocket`; job-hopper adapts its table socket. Identity is
   always an opaque `playerRef` string — the package never sees real user
   ids. Rejected: putting sockets in the package (transports differ),
   peer-simulation (neither app uses it), cross-app rooms (each app's
   players play together; see Non-goals).
5. **Perks/leaderboards: events out, storage stays home.**
   Engines emit `MatchResult { gameId, appId, seats: [{ playerRef, kind,
   placement, score }], variantFlags }`, serialized as JSON so job-hopper's
   Python backend consumes it without any TypeScript. Each host ships a
   tiny adapter: job-hopper maps `playerRef` → user id and feeds
   `game_standings` + perk evaluation (reusing `MIN_MATCHES`, magnitudes);
   ZenithGrid maps to its user id and writes its score store
   (perk-compatible later without engine changes). Every seat in the
   event carries its `kind`, so adapters can tell a human-vs-human win
   from farming bots: job-hopper keeps gating perks on real opposition
   (e.g. minimum human opponents alongside `MIN_MATCHES`), and AI seats
   never earn perks or leaderboard rows. `appId` values
   (`zenith-grid`, `job-hopper`) are registered in the package, and
   leaderboard keys are namespaced `{appId}:{gameId}:{variantDigest}`
   (a short hash of the active `variantFlags`, human-labeled in the UI)
   so cross-app standings never mix and variant play (rummy rake vs
   canonical) doesn't poison one leaderboard. job-hopper's advertised
   perk stays per `game_id` across its variants by design. Rejected:
   package-side storage or perk rules (app-specific economies).
6. **Migration: compare, merge, strangler per game, parity-gated.** For
   each game: compare both implementations → harvest the smarter ideas
   into the canonical engine → pin the merged behavior with parity
   fixtures → switch one app → switch the other → delete the ports.
   Parity fixtures are checked-in JSON per game (seed + scripted action
   sequence + expected state digests), generated by a script run against
   each app's current engine; shared CI replays them against the
   canonical engine, so the gate survives after the ports are deleted.
   Where the merge intentionally changes an app's behavior, that app's
   changelog notes it. Highest-divergence games (rummy) go after the
   pipeline is proven on clean ones (spades,
   space-invaders/astroassault).

## Recommended Approach

Phase 0 (scaffold): init `SharedGames` repo, package skeleton, `protocol/`
contracts (`NetTransport`, `HostRoom`, `MatchResult`), CI running vitest
plus a plain-node parity smoke (job-hopper's harness style), semver +
changelog convention, `v1.0.0` tag discipline, and an explicit LICENSE
file (proprietary by default if the repo is private; a real license
choice if it is public — decide with the visibility question below).
The package exports its own `ENGINE_VERSION` (== release tag); both
hosts log it at startup so a game bug is always traceable to the exact
engine build.

Phase 1 (pilots): extract spades engine (both apps have it, rules align
modulo a `blindNil` variant flag) and the space-invaders engine (already
half-shared via the vendored copy). Thread the injected `Rng` through both
(replacing `Math.random` call sites) so parity tests are seeded and
deterministic. Parity tests green in-package.

Phase 2 (host adapters): ZenithGrid consumes pilots via npm git dep —
each local engine file becomes a one-line `export *` shim, so every
importer and test runs shared code unchanged. job-hopper swaps its ports
in the esbuild bundle and recommits the built IIFE (its deploy reads the
committed bundle, not the sources). Both suites green; behavior diffs
documented. Note: ZenithGrid's multiplayer spades is a *separate embedded
engine* (like Canasta's was), so Phase 3 starts with merging the vs
variant into the canonical engine — the single-player surface alone
cannot serve MP.

Phase 3 (multiplayer pilot): implement `HostRoom` + spades MP over it in
both apps; node `.mjs` headless test (job-hopper style) plus vitest
(zenith style) covering host/guest/AI-fill flows. Shared-package side
shipped in v1.1.0 (canonical multi-seat engine + room surface + headless
matches green in both harnesses); remaining is app-side wiring: Zenith's
`SpadesMultiplayer` onto the room engine + `HostRoom`, and job-hopper's
table transport check. Zenith's backend already relays
`game:action`/`game:state` payloads opaquely (it stamps the sender,
rate-limits, and enforces room RBAC without inspecting game content), so
new schemas need no backend change as long as the envelope types are
unchanged — only brand-new envelope types would require backend work, in
that app's repo. job-hopper's table transport still needs its Phase 3
check (moves travel through its table scaffolding, results via REST
`/api/minigame/result`).

Phase 3 merge findings (v1.1.0, spades VS → canonical room engine):
- The VS engine was mechanics-identical to the single-seat engine modulo
  the team pairing ([[0,1],[2,3]] vs [[0,2],[1,3]]) — scoring now flows
  through one shared scorer parameterized by pairing, and the identical
  `aiBid` is a single export. Differential: 4 seeds x 2 lockstep rounds
  (nil + blind nil) byte-equal modulo messages/bookkeeping.
- Two real bugs fixed in the merge, both pinned by tests: AI partner
  awareness keyed off `(current+2)%4` (wrong seat for adjacent-team
  pairings — trumped winning partners) now keys off configured `teams`;
  blind-nil bids bypassed variant gating (always allowed) and now require
  the `blindNil` flag.
- Authority split that fell out of `HostRoom.runAiSeat`: the engine
  accepts bids/plays for any seat (host drives AI through the same
  functions), while the surface enforces seat policy — humans choose
  freely, AI seats expose exactly the policy move (non-policy AI intents
  rejected even when the bid itself is legal). `apply` re-checks what
  `legalActions` promises, so direct callers get the same guarantee.
- Room advancement needs a protocol primitive: engines stop at
  `roundOver` and never self-deal, so `HostRoom.setState` lets the host
  apply `nextRound` and broadcast (no-op off-host). No rng crosses the
  transport — the host owns the shuffle.
- Mode versioning: the room surface keeps `gameId: 'spades'` with
  `roomRulesVersion` 2, so a single-seat client joining a room game (or
  vice versa) fails loudly on version mismatch instead of misreading
  state.

Phase 3 app-side notes (Zenith `SpadesMultiplayer` rewrite, same release):
- The host drives its own seat directly (`setState(apply(...))`, no socket
  round-trip), so host moves never depend on the server echoing its own
  messages — only guest→host intents and host→guest snapshots travel the
  socket, both already proven by the old wire behavior. Render is
  byte-identical apart from the seat-variable rename and the engine's new
  bid bookkeeping (`bids[seat] === null` replaces `bidsSubmitted`).
- The `NetTransport` adapter filters non-envelope traffic (guest
  `request_next_round` / `request_sync`) before `HostRoom` sees it, so
  app-level flow messages never trip version-mismatch handling.
- Rejoin gap closed: the old guest kept a divergent local deal until the
  next host broadcast; now the guest sends `request_sync` on mount and the
  host answers with `syncGuest` (a fresh sanitized snapshot).
- Phase 4 (zenith slice): on `gameOver` the host builds the `MatchResult`
  and records the human team's score through the existing score store
  (`saveScore('spades-vs', ...)`); leaderboard panels read the same store
  through no new UI.

Phase 4 (results wiring): `MatchResult` adapters — job-hopper into
`game_perks`/standings, ZenithGrid into score store. Leaderboard panels
unchanged; they read the same stores through new writers.

Phase 4 app-side notes (job-hopper spades, same line — no backend change):
- The server pipeline was already generic (`game:result` → `record_match`
  → standings/perks invalidation); the gap was purely client-side: the old
  adapter never declared a winner, so MP spades tables always persisted with
  no winner (standings never credited, staked pots always refunded). Now
  `markOver` sets `winner` to the first human seat on the winning team (none
  when the winning team is all-AI — same as before), and `hostSettle`
  attaches `eng.matchResult(state, 'job-hopper')` to the result payload for
  engines that expose it. Solo spades already reported win/loss through the
  shell `onEndGame` → `/api/minigame/result` path (spades is in
  `PERK_CATALOG`), unchanged.
- Pinned on both sides: `test_mp_spades.mjs` §12 (mixed-table winner
  selection, all-AI silence, MatchResult/winnerTeam agreement) and
  `test_game_results.py::test_record_match_with_spades_matchresult_credits_winning_team`
  (winner tallied, match payload round-trips through the result column,
  leaderboard reflects it). Partnered-team dominance stays deferred per the
  backend's Decision 7 — untouched.

Phase 2b app-side notes (job-hopper spades swap, `shared-games@1.6.0`):
- The solo port could not become a re-export shim — its surface
  (`dealSpades`/`placeBid(state,player,bid)`/`botPlayChoice`, single hand,
  winner = higher single-hand score) never matched the canonical engine
  (`createGame`/`applyAction`, multi-round to 500 with bags). So the UI was
  rewritten against the shared surface and the 169-line port deleted; the
  bot-pump loop in the UI is gone (AI runs embedded in the engine).
  `Card` shapes are structurally identical, so render helpers transferred
  untouched. `shared-games` is now a real `dependencies` entry
  (`github:lromero74/SharedGames#v1.6.0`), and the bundle entry logs
  `ENGINE_VERSION` at startup per the traceability rule.
- Behavior diffs vs the old port (canonical wins, all covered by
  `tests/js/test_spades_shared.mjs`): multi-round to 500 with bag
  penalties instead of one-hand winner; blind nil exposed as a UI button
  (+200/−200) instead of regular-nil-only; lead rotates by round
  (round 0 still human-led); canonical `aiBid`/`aiChooseCardIndex`
  replace the port's `estimateBid`/`botPlayChoice` heuristics. The game
  shell's `finish(won)` contract is unchanged, so win/loss recording via
  the host `onEndGame` needs no backend change.
- The committed-bundle guard is load-bearing here: the test asserts the
  rebuilt `cardgames.bundle.js` contains the version marker and none of
  the deleted port's strings, so a forgotten rebuild fails loudly.
- Out of scope (unchanged): `frontend/js/mp_spades.js` (host-authoritative
  4-player adapter, covered by `test_mp_spades.mjs`) still runs its own
  scorer — it migrates to the room engine in Phase 3, not 2b.
- Space-invaders pilot (landed after the spades swap, same release line):
  the earlier direct UI rewire was correctly reverted — the arcade fidelity
  guard mandates the UI stay bound to the zenith engine path. The retry
  instead turned the 548-line vendored port into a one-line re-export shim
  (`export * from 'shared-games/engines/space-invaders'`), which keeps the
  guard green (file path, `createInitialState`, and UI import all intact)
  while running canonical code. This was possible only because the port and
  the canonical engine share an identical export list — the only semantic
  diffs are the threaded `Rng` params (default = live randomness, identical
  at runtime) and `updateGame` mutating in place (safe: the UI loop always
  uses the return value and holds no stale references). Proven by
  `tests/js/test_si_shared.mjs`: seeded determinism + cross-seed divergence
  through the transpile-and-run shim. Incidental finding: the 187-line
  class-based `astroAssaultEngine.ts` has zero `src/` importers (the live
  game is UI + zenith port) and survives only via its own test — deletion
  candidate for a later cleanup, not this swap.

Phase 3 app-side notes (job-hopper `mp_spades.js` → room engine, same line):
- The 310-line embedded engine is now a same-surface adapter over the room
  engine: `deal/apply/aiNext/aiAction/project` plus `max/minPlayers` are
  unchanged, so `multiplayer_table.js` (registry, hostSettle, renderSpades)
  needs no edits. The room engine reaches the plain-script adapter through a
  new `window.SharedGames` bridge the cardgames bundle publishes
  (`spadesRoom` namespace + rng constructors, typed on `Window`); the
  adapter resolves it lazily at deal time and throws on a stale bundle
  instead of running divergent logic. `deal` now takes an rng (`() =>
  number`), not the old deck-shuffler — the only caller passing a shuffler
  was the test.
- Renderer contract preserved byte-for-byte: order-parity teams ([0,2] vs
  [1,3], which the renderer also derives as index % 2), `nil` display
  strings, `myBid: 'awaiting'`, lastHand breakdown (deltas recomputed from
  cumulative scores so nil bonuses and bag spills report exactly), trick
  labels/colors, counts, `winner_team`. The engine stops at `roundOver`, so
  the adapter snapshots lastHand and deals the next round itself; `winner`
  stays unset exactly as before (table result flow untouched).
- Canonical-wins diffs: lead rotates by round number (seat `roundNumber %
  4`) instead of left-of-dealer; exact ties at 500+ end the game instead of
  dealing on; numeric bid 0 always scores as nil (the old code gave no bonus
  for numeric 0 — no live path ever sent one). Proven by the rewritten
  `test_mp_spades.mjs` (12 sections incl. seeded full-game determinism, a
  MatchResult section, and an end-to-end run through the COMMITTED bundle in
  a bare VM that fails loudly on a forgotten rebuild).
- Upstream fix landed (`fix/spades-room-seats`): `createRoomGame` now
  accepts 0–4 human seats (empty = full simulation, all four = full-human
  table) — the room policy surface already handled both, so the 1–3 cap was
  needlessly strict and is gone, with tests. Backwards compatible; full
  suite green (1445). The job-hopper adapter keeps its mechanical values
  (harmless), since it never consults the policy surface. Correction to an
  earlier note here: there is no `tricksPlayed` field in shared spades state
  (the adapter projects it from `completedTricks.length`, correctly) — no
  upstream reset was ever missing.
- Adapter bug caught in self-review (fixed + pinned by §11 of the test):
  the round snapshot ran only on `roundOver`, so the final round never
  snapshotted `lastHand` (stale by one round at game over) and
  `roundStartScores` never reset (round 2+ deltas went cumulative). Now the
  snapshot runs on both terminal phases with per-round deltas.
- Phase 4 hook is in place: `MPSpades.matchResult(state, appId)` builds the
  room `MatchResult` for a finished table (see Phase 4 notes above).

Known pre-existing inconsistency surfaced by this line (tracked as audit
follow-up per 2026-09-21 decision — NOT fixed here): the rebuilt
`cardgames.bundle.js` fails `test_theme_contract_renderers.mjs`, which
demands `var(--sv-*)` tokens in the bundle. No committed cardgames source
has ever contained those tokens (`git log -S 'sv-card'` is empty for the
whole directory) — the Sep-1 bundle holding 170 of them was built from
uncommitted src. A fresh bundle from real src therefore cannot satisfy the
test, and restoring tokens would visibly change shipped card-game styling
(theme `--sv-card: #27250f` vs the hardcoded `#0f1830` look). Every other
file the test audits still passes. The audit line owns the src/test/bundle
reconciliation; this line must keep rebuilding the bundle on every engine
change regardless.

Phase 5 (strangler): remaining games in divergence order — triage by
diffing each port against its canonical seed, smallest behavioral diff
first, rummy last (variant flags for rake/13-card/ace values). Delete
each port only after both apps run the shared engine.

Phase 5 status: Wave 1 shipped 2026-09-21 as `shared-games@1.2.1` /
ZenithGrid v3.48.0 (both live): hangman, snake, nonogram, memory,
tic-tac-toe, wordle, minesweeper, mahjong, 2048, ultimate-ttt,
video-poker, connect-four, war, freecell, sudoku, solitaire,
crazy-eights, speed — each a thin re-export shim with tests moved
upstream. Seams: threaded rng everywhere (defaults preserve call
sites), JSON-safe boundaries (hangman guesses as arrays), host content
stays in-app (word lists, puzzle banks, layouts, tile art, dictionaries;
mahjong takes layout + tile defs). New coverage where originals had
none: video-poker pay table, freecell rules, crazy-eights rules.
Release lesson: v1.2.0 shipped with an incomplete committed `dist/`
(new engine builds left uncommitted — `git diff` cannot see untracked
files), fixed as v1.2.1; `dist:check` now also fails on untracked
`dist/` files.

Phase 5 status: Wave 2 shipped 2026-09-21 as `shared-games@1.3.0` /
ZenithGrid v3.49.0 (both live and verified — web :8100 and trader
:8101 report v3.49.0): blackjack, canasta, chess, euchre, bridge,
texas-holdem, cribbage, rummy-500, dino-runner, centipede, lode-runner,
crossword — plus leftover local suites ported upstream (spades
blind-nil, space-invaders update). All 41 ZenithGrid games are now
canonical in `shared-games` (1378 tests green vs 482 at v1.2.1;
zenith suite 1807 green with engine tests moved upstream). Seams:
threaded rng everywhere (defaults preserve all call sites); bridge
needed threading through private helpers too (`dealHand`,
`advanceBidding`, `makeBidInternal`/`passBidInternal`) — when the
shuffle sits behind an internal helper, thread the seam through the
whole internal call chain, not just the exported entry points.
Shared card helpers added: `createDoubleDeck`, `createEuchreDeck`,
exported `SUITS`. New coverage where originals had none: blackjack
(9), lode-runner smoke (6). Ported verbatim: dino-runner's own
pluggable RNG streams (keep that API — do not add a second seam),
crossword's local mulberry32 twin (daily-seed grids must stay
bit-for-bit stable — never swap the PRNG under a shipped daily).
Test-port hygiene: ported suites must be deleted locally in the same
change (stale duplicates found for chess, spades blind-nil,
space-invaders update — the last two had unique coverage the upstream
suites lacked, so port-then-delete, not just delete).
VS-merge candidates still open: `blackjackVsEngine.ts`,
`CanastaVsEngine.ts` (the latter already reuses base meld/scoring
helpers — a head start on the merge). Analysis 2026-09-21:
- Blackjack VS is host-authoritative 2-humans + dealer on a shared
  shoe; it already imports scoreHand/ensureShoe/drawCard/constants via
  the shim but still takes createShoe/Card from cardUtils (switch to
  shared). No VS tests exist — TDD required. No insurance phase in VS
  (betting/playerTurn/dealerTurn/payout) vs base
  (betting/insurance/playerTurn/aiTurn/dealerTurn/payout) — the merge
  must decide insurance per-seat. Shape: new `multiplayer.ts` with
  N-seat state reusing base helpers + differential parity vs the
  vendored VS original, then switch BlackjackMultiplayer.
- Canasta VS header explicitly defers unification ("future work").
  The blocker is team mapping: base `teamOf(player) = player % 2`
  (0+2 vs 1+3) vs VS needing humans (0+1) on one team — the canonical
  engine needs parameterized team mapping before the merge. Also
  switch its createDoubleDeck/shuffleDeck/Card imports to shared.

Phase 5 triage (measured 2026-09-21 over zenith-grid; every engine is
already React-free, so cost ≈ size × randomness × MP-merge):
- Wave 1 (small, pure, mostly tested — extract first): hangman, snake,
  nonogram, memory, tic-tac-toe, wordle, minesweeper, mahjong, 2048,
  ultimate-ttt, video-poker, connect-four, war, freecell, sudoku,
  solitaire, crazy-eights, speed. Untested engines needing new tests
  first: freecell, video-poker (hearts/shalas/lode-runner sit in later
  waves for other reasons).
- Wave 2 (mid-size or MP): checkers, cheat, backgammon, go-fish,
  gin-rummy, plinko, hearts (untested — test first), spoons, shalas
  (untested), blackjack, dino-runner/centipede/lode-runner (physics loops,
  not turn engines — extract as step functions, no room surface).
- Wave 3 (large or variant-heavy): chess, canasta, euchre, bridge,
  texas-holdem, cribbage, rummy-500 LAST (735-line engine + 896-line
  tests + rake/13-card/ace variant flags). Correction 2026-09-21: the
  whole Wave 3 list plus crossword (missed in triage — 380-line engine
  + themes + backgrounds) actually shipped inside Wave 2; the size
  estimate over-ranked them because every engine was already
  React-free with tests. Remaining: VS-merges (blackjack, canasta).
- VS-merge candidates (separate embedded MP engine, same treatment
  spades just got — merge, don't strangler): blackjack (`blackjackVs
  Engine.ts`), canasta (`CanastaVsEngine.ts`). The other `*Multiplayer`
  components (bridge, cheat, checkers, chess, connect-four, crazy-eights,
  cribbage, euchre, gin-rummy, go-fish, hearts, memory, speed,
  texas-holdem, tic-tac-toe, ultimate, war, shalas) need a per-game check
  whether MP logic is embedded in the component or already engine-shaped.

Phase 6 (deprecate): remove `cardgames/src` ports and ZenithGrid-local
duplicates now covered; archive the decision log per game
(adopted-from-zenith / adopted-from-job-hopper / variant / drift-fixed).

## Work Plan

1. Init repo, package, contracts, CI, conventions (Phase 0).
2. Extract spades + space-invaders engines with parity fixtures (Phase 1).
3. ZenithGrid adapter + port deletion for pilots (Phase 2a).
4. job-hopper adapter + bundle swap for pilots (Phase 2b).
5. `HostRoom` + spades MP in both apps, both test styles (Phase 3).
6. `MatchResult` adapters for perks/standings/scores (Phase 4).
7. Per-game compare-harvest-strangler queue with parity gates (Phase 5).
8. Port deletion + decision log incl. per-game adoption notes (Phase 6).

Dependencies are strictly ordered 1→8; 3 and 4 may overlap once 2 lands.
Owners/surfaces: shared package (new repo), zenith `frontend/src/pages/games`,
job-hopper `frontend/cardgames` + `frontend/js/mp_*` + `backend/game_perks`
adapters only. Governance: single owner (you); changes land via PR with the
parity gate green, releases cut as semver tags with changelog entries —
same discipline as the existing apps.

## Validation Plan

- Phase 0: `npm test` (vitest) + `node parity-smoke.mjs` green in CI;
  `npm install github:lromero74/SharedGames#semver:^1.0.0` resolves in a
  scratch app.
- Phases 1–2: parity fixtures replay green; both apps' full suites green
  (`npx vitest run` in zenith-grid frontend; `npm run test:js` plus
  `pytest` in job-hopper, with node tests running against the rebuilt
  bundle — rebuild-then-test order matters); `npx tsc --noEmit` clean in
  all three repos; both apps' startup logs show the expected
  `ENGINE_VERSION`. Fixture-seeding notes: stub randomness with
  `vi.spyOn(Math, 'random')` (`vi.stubGlobal` does not traverse dotted
  paths), and shared defaults must delegate lazily (`() => Math.random()`,
  never a captured reference) or stubs won't observe them.
- Phase 3: headless host/guest/AI-fill match completes identically under
  both harnesses (including illegal-intent rejection and a resync
  snapshot); manual 2-browser playtest per app.
- Phase 4: fixture `MatchResult` produces correct standings/perk/score
  writes in each app's store; leaderboard panels show new entries.
- Phase 5+: per-game parity gate before port deletion; production spot
  check per migrated game.
- Post-deploy: expect the trader to crash-loop briefly after a restart
  (`stream route reconciliation is unavailable: busy`) — the killed
  generation's entry-attempt record (120s TTL) blocks retries until it
  expires, then the 10s manager retry succeeds. Do not misdiagnose this
  as a broken release and do not bypass the lease; verify with fresh
  `:8101/api/health` checks after the window (seen clearing ~3 min
  post-restart on v3.50.0).
- Highest-risk validation: the Phase 3 headless MP match — it exercises
  the transport adapters both apps must get right.

## Risks / Rollback

- Divergent rules players rely on (rummy rake): variant flags preserve
  them; changelog notes any adopted-canonical change. Rollback per game:
  re-pin the dependency to the previous tag (instant, no code restore);
  revert the adapter commit only if the adapter itself is at fault. Ports
  stay in-tree until Phase 6 as the second line of defense.
- Host UX differences (React vs DOM): contained — UI never moves, only
  engines; rendering bugs are impossible by construction.
- Bundle weight (job-hopper IIFE): tree-shaken per-game imports; CI
  asserts bundle size delta per release.
- Test-runner split (vitest vs node scripts): shared CI runs both;
  contract is "both green", not "one runner".
- New repo overhead: mitigated by semver tags + lockfile pins; apps
  upgrade games on their own schedules.

## Open Questions

- Should `SharedGames` be private (needs credential helper on the Fedora
  build path) or public (no game IP concerns either way)? Default:
  private; both install paths work identically over git URLs.
- Exact `MatchResult` placement semantics for draws/team games: propose
  `placement` integers with ties sharing a number; confirm against
  `game_perks` expectations during Phase 4.
- Rummy canonicalization: keep 7-card no-rake as canonical with a
  `classicRake` variant, or the reverse? Default: canonical = current
  ZenithGrid rules (better-tested), variant flag preserves job-hopper
  behavior.

## Sources

- [npm-install docs (git dependencies, commit-ish, semver ranges)](https://docs.npmjs.com/cli/v8/commands/npm-install/?v=true)
