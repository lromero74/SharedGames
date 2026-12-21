# SharedGames — agent notes

Shared game engines + Table Lab demos. Two hosts consume this repo
(SaltaVidas spends LC and records wins; ZenithGrid uses modes only), so
everything here must stay host-agnostic. The full contract is defined in
[docs/HOST_CONTRACT.md](docs/HOST_CONTRACT.md) — read it before changing
anything under `src/` or `demo/card-table/`.

## Don't break

- `confirmLaunch` / `launchCallbacks` semantics are pinned by
  `demo/card-table/contracts.test.mjs`. Solo and race/room launches share
  no state. Never let one invoke the other's flow.
- Outcome shape is `MatchResult` (`src/protocol/types.ts`); it is the ONLY
  result format. Do not invent fields. `gameId` is engine-owned.
- `mountTable` shell rules: at-most-once per deal, fresh `dealId` per deal,
  abandon-without-finish reports nothing. Polish must not alter these
  (see HOST_CONTRACT §3).
- Tens-only face-down cards in war are hidden information: no count, rank,
  or `isTens` introspection (see war review notes; tests enforce this).
- Embeddable surface: `surface.js` owns the outcome sink (never fork it);
  `shell.js` is chrome around the core; per-mount `w-` classes, never ids;
  shared CSS scoped under `.sg-table` (keyframes `sg-*`); war layout lives
  in `demo/war/view.css` (see HOST_CONTRACT §7).
- Demos import from `dist/` — rebuild after changing `src/` or Table Lab
  ignores it. Run the full gate (`npm run ci` or at least build + vitest +
  test:cards) green before pushing.
