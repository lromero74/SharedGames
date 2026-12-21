# shared-games

Single source of truth for game engines, multiplayer protocol, and
match-result events shared by ZenithGrid and job-hopper. Framework-free:
pure TypeScript, zero runtime dependencies. See [PLAN.md](./PLAN.md).

## Use

```bash
npm install github:lromero74/SharedGames#semver:^1.0.0
```

```ts
import { createHostRoom, sortHand, mulberry32, ENGINE_VERSION } from 'shared-games'
```

## Develop

```bash
npm ci
npm run ci   # typecheck + vitest + node parity smoke
```

## Conventions

- Engines are pure: no DOM, no clocks, no `Math.random` (injected `Rng`),
  JSON-serializable state only.
- Every engine exposes `gameId`, `rulesVersion`, `createGame`,
  `legalActions`, `isGameOver`, `buildMatchResult`, `sanitizeForGuest`.
- `rulesVersion` bumps on behavior-affecting changes only.
- Releases are semver git tags with [CHANGELOG](./CHANGELOG.md) entries.

## Card Room

Run `npm run dev:cards` and open http://127.0.0.1:4173/ for 21 card games.
The [table guide](demo/card-table/README.md) covers local play, Spades
partner testing and integration. Import `manuals` from
`shared-games/card-manuals` and pass `manual: manuals[gameId]` to
`mountTable` from `shared-games/card-table`. Load `shared-games/card-table.css`
in the game document. The preview uses these same modules. Existing host
renderers must opt in. Host matchmaking, billing and transport stay with
the calling application.
