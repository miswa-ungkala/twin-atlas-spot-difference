# TWIN ATLAS — 16 Scenes, 143 Differences, Chain Relay

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/miswa-ungkala/twin-atlas-spot-difference/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/miswa-ungkala/twin-atlas-spot-difference/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

Entry for the [make.fun](https://make.fun) bounty
[Make the best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261216-0400).
Join make.fun with my referral: https://make.fun/r/sg70sg70

## The game

Two near-identical pictures sit side by side in each of **16 hand-themed scenes**
(Harbor Dawn, Night Market, Coral Reef, Space Dock, Moon Garden, …), painted
procedurally on canvas from fixed seeds — no images, no network, identical on
every machine. Each scene hides **8–10 differences (143 in total)**: recolours,
vanishing objects, grown/shrunk objects, swapped shapes and golden rings.

**The twist — CHAIN RELAY:** find a difference within 8 seconds of the last one
and your score multiplier climbs (x1 → x5) while **+3 seconds bank onto the
clock**, so a hot streak literally buys time. A wrong click breaks the chain,
costs 5 seconds and one of five lives. Hints (3 per scene, −150) ring a hidden
difference. The HUD tracks score, chain meter, time bank, lives, found/remaining
counter, a 16-scene atlas map, six achievements and an event log. Clear all 16
scenes to become Atlas Master.

## Controls

- **Click** either picture to mark a difference
- **Arrow keys** move the reticle, **Enter/Space** marks it
- **H** hint · **M** sound on/off

## Run it

Static files, no build step: serve `game/` with any static HTTP server and open
`index.html` in desktop Chrome. `node main.ts` (Node 22) copies `game/` and
`screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`
with the vendored make.fun library, as the bounty requires.

## Layout

- `game/index.html` — page, HUD and styles
- `game/src/scenes.js` — 16 themes, seeded scene factory, the 143 differences
- `game/src/draw.js` — procedural painter for every object kind and backdrop
- `game/src/game.js` — chain-relay rules, input, sound, screenshots, self-test
- `screenshots/` — four real renders of the game (first is the cover)
- `main.ts`, `vendor/makefun-game.ts` — hand-in program and the kit's dossier library

MIT licensed. Original art, names and code, built for this bounty.
