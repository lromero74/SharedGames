# Spades table lab

SharedGames supplies the card engines to both host apps.
This local Spades prototype explores a shared full-screen table for both Games
tabs. Neither app has integrated it yet.
The optional browser table and manuals have separate package exports.
The same-browser partner transport is for local testing only.

## Launch

From this checkout:

```sh
npm run dev:cards
```

Open http://127.0.0.1:4173/demo/spades/ and press **Launch Spades**.
Or go straight to http://127.0.0.1:4173/demo/spades/?launch=1.
The script builds the canonical engine and serves the checkout with Python 3.
The server binds only to the local machine. Browser device emulation works;
access from a separate physical device needs an explicitly LAN-bound server.

## Try

- Bid, then play a full round against three AI players. Only legal cards are
  enabled. Scores, nil bids, bags, follow-suit, and trump use the existing engine.
- Open Atmosphere: Emerald, Midnight, or Oxblood felt; warm, cool, or neutral
  lighting; gold, violet, ice, or no aura; adjustable light intensity.
- Appearance persists locally. Reduced-motion preferences are respected, and
  Still atmosphere also disables movement. Card ink remains conventionally
  red/black. No remote fonts, images, or runtime dependencies are needed.
- Resize to a phone, tablet, desktop, or short landscape viewport. Landscape
  phones switch to a side-by-side table and two-row card grid.
- Escape or the close button returns to the launcher without losing the match.
  The expand button optionally requests native browser full-screen mode.
- **Test with a partner** creates a separate duo table. Then **Open partner
  tab** opens North in the same browser, same origin, same profile. South and
  North are teammates, East and West remain AI. Keep the host tab open.

The same-browser partner test uses `createHostRoom`, per-seat legal actions,
and sanitized snapshots. BroadcastChannel is a local demonstration transport,
not authenticated internet multiplayer. Each app must use its own
authenticated room transport and seat identities. Do not ship this transport as-is.

## Design direction

The current treatment uses layered CSS materials, SVG paper grain and felt
noise, vector pip/court artwork, soft cast shadows, and animated card entry.
It is deliberately a first visual direction, not a claim of photorealistic
3D. A WebGL pass can add moving specular light, normal-mapped cloth and card
edges after the table composition and mobile interactions are approved.

Each app can open the table from its Games tab, supply its own theme and
room state, and handle player actions through its existing game lifecycle.
The host app keeps control of settlement, achievements, accessibility,
reconnection and closing the table.

## Verify

```sh
npm run ci
node --test demo/spades/table.test.mjs
```
