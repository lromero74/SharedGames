# Shared card tables

Run `npm run dev:cards` and open [/demo/spades/?launch=1](http://127.0.0.1:4173/demo/spades/?launch=1)
or [/demo/war/](http://127.0.0.1:4173/demo/war/). These are local examples.
Neither consumer app currently mounts this prototype.

## Adding a game

Load base.css in a dedicated game document and mount one table with
`mountTable(root, {name, meta, body, footer, manual, nextAI, onClose})`.
See ../war/war.js for a minimal example and ../spades/table.js for a
four-seat room. Use trusted templates for meta, body and footer. Put
dynamic text in textContent. Call open() on launch and update() after state
changes. The host app owns transport and supplies sanitized player views.

- Use felt(content) for the table, cardArt(card) and cardLabel(card) for
  visible faces, and card-back for hidden cards. Keep each physical card's
  node stable through syncCards. Multiple decks need distinct instance IDs.
- Set --preferred and --card-limit on cards inside the felt. Define the
  latter against the playable container in cqw and cqh to account for
  rows, overlap, and rotation. Outside the felt multiply preferred sizes
  by --card-scale and cap them to the available space. Zoom is stored per
  game. Lighting, felt, motion and aura are shared.
- Provide manual.goal and manual.steps. Each step contains a title, a
  paragraph and optionally an array of [rank, suit, caption] illustrations.
- On the host, nextAI() returns one {key, choices, act} or nothing when
  waiting for a person. Use an immutable state or a stable turn ID for key.
  act() applies exactly one legal decision. The common scheduler handles
  pauses, cancellation and consecutive AI turns. Guests never run AI.
  Engines that resolve several decisions in one synchronous call need a
  per-action adapter before they can show each decision separately.

Run `node --test demo/*/*.test.mjs` after building the engines.

## Local Card Room

Open http://127.0.0.1:4173/ for the full catalog. The single-player previews
run locally. Spades also includes a same-browser partner demo. Hints are
opt-in and local to the browser. A game supplies a legal target, title,
explanation, stable decision key and action. Pass multiplayer=true for
all rooms and races, even if a race runs a local board.

## Consumer boundary

The lobby is a preview, separate from both host applications. Keep mode
selection with the host. confirmLaunch forwards the caller's play callback
and args by identity. Leave and Escape return to the caller without starting.
In ZenithGrid the MultiplayerWrapper owns renderSinglePlayer and
renderMultiplayer(roomId, players, playerNames, mode, roomConfig, onLeave).
VS and races retain the host's room transport and synchronization. In
job-hopper keep gameHostHooks, the onStartGame gate and onEndGame result,
seeded race launchers with onRaceFinish, and the svTable / svHomePlay paths.
This preview has no charging, clock, results or matchmaking authority.
Some rules functions resolve AI responses synchronously. Their UI can
delay the combined result but cannot animate individual hidden steps.
