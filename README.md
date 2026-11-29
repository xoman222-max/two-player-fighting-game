# NEON CLASH — Fists of the Rift

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/xoman222-max/two-player-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/xoman222-max/two-player-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

A complete, original two-player fighting game that runs offline in a desktop
browser from static files. Built for the make.fun bounty
[`best-two-player-fighting-game-20261129-1200`](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200).

## Play

Serve `game/` with any static server (or `node serve.ts`) and open
`http://localhost:8080`.

- **Title → Fighter select → Arena select → Fight** (best of 3 rounds, 60 s timer)
- **P1:** A/D move · W jump · S block · F punch · G kick · H special
- **P2:** Arrow keys · J punch · K kick · L special
- **C** toggles 2 players / vs CPU, **V** changes CPU difficulty, **Esc** pauses,
  **M** mutes, **R** rematches.

## What's in the game

- **6 original fighters** — KIRA (Volt Striker), BRUTUS (Stone Grappler), YUKI
  (Frost Archer), REX (Blaze Brawler), MIRA (Shade Ninja), BOLT (Clockwork
  Brawler) — each with distinct silhouette, speed, reach and a meter-powered
  special: dash rush, command grab, full-screen ice projectile, launcher,
  teleport strike, multi-hit spin.
- **3 animated arenas** — Neon Dojo (rain, lanterns), Sky Temple (moon,
  drifting clouds, shrine), Scrap Yard (rising sparks, junk piles).
- **Real fighting-game systems** — light/heavy/special with startup, active and
  recovery frames; blocking with chip damage and blockstun; hitstop, screen
  shake, hit sparks, damage numbers and combo counter; super meter; best-of-3
  rounds with timer and K.O. slow-motion; a CPU opponent with three
  difficulties that approaches, blocks, jumps in and spends meter.
- **Synthesised sound** — WebAudio effects and a music loop, no audio files.
- **Accessibility** — screen-reader status announcements, pause on tab hide.

## Layout

- `game/index.html` + `game/src/` — the game, plain ES modules, no libraries,
  no network requests. `config.js` constants, `fighters.js` roster,
  `world.js` simulation, `render.js` drawing, `audio.js` sound, `input.js`
  keyboard/mouse, `shots.js` staged screenshot scenes, `main.js` boot + loop.
- `screenshots/` — 4 real renders of the game's own code (title, fighter
  select, mid-fight, K.O.), staged deterministically with `?shot=…&seed=7`
  (see `shots.json`).
- `main.ts` — the make.fun entry program: copies `game/` and `screenshots/`
  to `/output` and writes `dossier.json` with the vendored library.
- `vendor/makefun-game.ts` — the kit's library, unchanged.

## License

MIT — see `LICENSE`.
