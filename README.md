# Almost Atlas — Twin Plates

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/DeBu9/spot-difference-atlas-peer/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/DeBu9/spot-difference-atlas-peer/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game entered in make.fun's
[best-spot-the-difference-game-20261216-0400](https://make.fun/c/best-spot-the-difference-game-20261216-0400).

Every plate in this cartographer's atlas was printed twice — and the second
printing quietly changed. Two near-identical illustrated plates sit side by
side in gilt frames, split by a dark centre spine that counts how many
differences are still hidden, one pip per change. Click either printing
where they differ; a green ring and tick mark the find on both.

## The four plates

| Plate | Scene | Hidden changes | Clock |
| --- | --- | ---: | ---: |
| I | Coral Atoll — lagoon, palms, signal tower, boats | 5 | 2:30 |
| II | Ember Volcano — lava streams, village, river | 7 | 3:00 |
| III | Aurora Observatory — dome, telescope, snowman | 9 | 3:30 |
| IV | Oasis Caravan — tents, camels, bunting | 11 | 4:00 |

Each plate is painted object by object in canvas code (no image files), and
each carries a pool of possible changes larger than the number asked for:
recolours, vanished boats and clouds, extra gulls and stars, a changed
signpost letter, a new lava stream… The seed picks which quiet changes this
printing carries, so replays differ — and `?seed=N` in the URL replays the
exact same atlas a friend saw.

## How to play

- **Mouse / touch:** click either picture where the printings differ.
- **Keyboard:** arrow keys steer a golden reticle (crossing the spine moves
  it to the other printing), **Space** or **Enter** marks the spot.
- **H** — hint: a dashed ring pulses around a hidden change (−50 points,
  3 per plate).
- **P** — pause. **M** — mute the synthesized chimes. **R** — reprint the
  current plate. **Enter** — open the atlas / next plate / new atlas.

Finds score 100 plus a growing streak bonus; wrong marks cost 25 points
and 5 seconds and break the streak. Finishing a plate early pays a time
bonus. The run ends in the cartographer's ledger: changes found, time,
wrong marks, hints, best streak and final score.

## Running it

The game is static files with no build step and no network requests:

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

or open `game/index.html` through any static file server. Screenshot
staging for the entry dossier lives behind `?shot=play|start|play2|end&seed=1`
(see `shots.json`); `main.ts` packages `game/`, `screenshots/` and the
dossier for make.fun:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page shell and status line for screen readers.
- `game/src/paint.js` — shared flat-illustration helpers (clouds, palms…).
- `game/src/plates.js`, `game/src/plates2.js` — the four plate painters;
  a difference is a different instruction to the same painter.
- `game/src/scenes.js` — plate captions and difference pools.
- `game/src/render.js` — atlas frame, spine counter, HUD and screens.
- `game/src/main.js` — game flow, input, timer, screenshot staging.
- `game/src/rng.js` — seeded selection of each printing's changes.
- `game/src/audio.js` — WebAudio-synthesized sounds, no audio files.

MIT licensed; see `LICENSE`.
