# SharedGames Host Contract v1

How a host app (SaltaVidas, ZenithGrid, or any future consumer) launches
games and receives results. This is the entire integration surface. The
package never touches host concepts: no accounts, no credits, no tokens,
no rankings, no sockets. Hosts supply those outside.

## 1. Launch (host owns the gate)

- `confirmLaunch({ name, goal, play, args, leave, source })` (demo helper)
  or the lower-level `launchCallbacks({ play, args, leave, source })`
  from `demo/card-table/launch.js`. Semantics are pinned by
  `demo/card-table/contracts.test.mjs`:
  - `play(...args)` runs the host's own start flow (charge, mint result
    token, whatever the host needs). The shared code NEVER turns a race
    or room launch into a local solo deal.
  - `leave` / Escape runs the host's abort flow. Neither path invokes the
    other's callback.
- Hosts that embed the Table Lab demos in an iframe do NOT get a lobby:
  there is intentionally no lobby fallback. One deal, one game, then leave.

## 2. Outcome (engines own the facts)

Every engine reports the canonical shape below; hosts score it however
they want. Per-game files:

- `src/protocol/types.ts` — `MatchResult`, `MatchSeatResult`, `SeatDecl`,
  `EngineSurface` (the normative definitions; read these first).
- `buildMatchResult(state, appId, seats)` — one per engine (spades and
  space-invaders implement `EngineSurface`; war exposes a standalone
  `buildMatchResult`; every engine adopts it over time).

```
MatchResult {
  gameId: string        // stable engine id ('war', 'spades', ...) — NEVER display text
  rulesVersion: number  // bumps on behavior-affecting engine changes only
  appId: string         // host identity the HOST supplies ('saltavidas',
                        // 'zenithgrid'); Table Lab demos default to 'table-lab'
  seats: [{ ref, kind, placement, score }]
                        // ref: 'seat:N'; kind: 'human'|'ai';
                        // placement: 1-based, ties share a number;
                        // score units are per-game (see §4)
  variantFlags: string[] // rule variants in effect (see VARIANTS in types.ts)
}
```

Rules:

- `gameId` is engine-owned. Pages and shells pass results through; they
  never construct or override it.
- `placement` is the scoring signal; `score` is informational. Ties share
  1st place — hosts record a shared-first as no-win-no-loss, never as a
  loss for one side.
- `finishedAt` (ms epoch, stamped by the shell at delivery) and `dealId`
  (shell-generated per deal, exposed as `table.dealId`) ride on the
  delivered envelope alongside the MatchResult. Hosts use `dealId` for
  idempotency/dedupe.
- Abandon rule: closing the table WITHOUT `finish()` delivers NOTHING.
  Hosts score an abandoned deal as no game, never as a loss.
- Room play: every seat reports its own local view; hosts score whichever
  seats they care about. Only the host tab reports (guest tabs never do).

## 3. Polished tables (mountTable shell)

`mountTable(root, layout)` from `demo/card-table/shell.js`:

- `layout` may carry `onGameOver(detail)` and `appId`. The `detail`
  delivered is the enveloped MatchResult.
- Pages call `table.finish(matchResult)` at terminal engine states and
  `table.newDeal()` whenever they (re)deal without closing the dialog
  (e.g. Play-again). The shell guarantees at-most-once delivery per deal;
  `table.open()` also re-arms (a fresh viewing = a fresh deal).
- The shell ALSO dispatches `new CustomEvent('sharedgames:gameover',
  { detail })` on the table root, so even a cross-origin iframe embedder
  can observe results without callback access.
- Polish (shell visuals, animations, Table Lab chrome) MUST NOT change any
  of the above. Do not add host concepts to the shell, do not invent
  result fields, do not deliver twice, do not report abandoned games.

## 4. Per-game score units

- `war`: cards banked by that seat over the game (engine `playerScore` /
  `aiScore`).
- `spades`: own-team game points (first to 500; engine `teamScores`).
- `space-invaders`: see its `buildMatchResult`.
- New engines: document their units here when adding `buildMatchResult`.

## 5. Versioning

- Engine behavior changes bump that engine's `rulesVersion`.
- `ENGINE_VERSION` (package) traces which engine build produced a result.
- Contract changes here bump this document's version and get a CHANGELOG
  entry. Hosts pin the package by commit/tag; nothing auto-updates them.

## 6. What hosts do (checklist for a new consumer)

1. Gate entry through your own deal flow (charge/record whatever you need).
2. Pass `appId` (and `onGameOver` if embedding directly) into the table.
3. On outcome: dedupe by `dealId`, score `placement`, ignore `score`
   except for display, treat shared-1st as no-win-no-loss.
4. On dialog close with no outcome: record nothing.

## 7. Embeddable presentation (pluggable look)

Hosts that want the polished card-table look as a look — not a page — mount
it chromelessly. Demo pages and host embeds share one code path: the demo is
a chrome shell around the same core the embed mounts.

- `mountGame(el, { gameId, appId?, onGameOver?, ... })` — registry mount,
  imported by hosts as `shared-games/mount` (source file
  `demo/card-table/mount.js`, registry `demo/card-table/tables.js`).
  `gameId: 'war'` today;
  unknown ids throw. Returns the table handle (`{ initialState, onState,
  getState, dispose }` where the view provides them).
- `createTableCore(layout, root)` / `mountSurface(root, layout)`
  (`demo/card-table/surface.js`) — the outcome sink lives in the core
  exactly once (§3 at-most-once semantics unchanged). Chrome (dialog,
  topbar, panels, storage) is NOT part of the surface; the demo shell
  (`demo/card-table/shell.js`) delegates pace/sink to the core.
- Views are mount-agnostic: `createWarTable(mount, el, opts)` takes a mount
  function and a root element, uses per-mount `w-` classes (never ids), and
  loads its own layout CSS (`demo/war/view.css`, self-injected for bare
  embeds). Multiple mounts on one page are safe.
- Shared CSS is scoped under `.sg-table` (keyframes `sg-*`); the single
  documented exception is a page-level `body{margin:0}` reset.
- Controlled state (host in/out, host-persisted) with duo-page transport
  default; see `surface.js` for the current shape.
