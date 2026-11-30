# Emberfall — Keeper of the Last Light

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/dwi085/makefun-best-arcade-game-20261201/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/dwi085/makefun-best-arcade-game-20261201/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

An original arcade game built for the [make.fun "Make the best arcade game" bounty](https://make.fun/bounty/best-arcade-game-20261201-2000) — $100 shared by the top 50 entries, judged pairwise by an AI judge from screenshots and source.

## The game

You are the **Wisp-Keeper**, a little lantern spirit gliding along the bottom of a dark cavern sky. Glowing embers rain down — catch them to feed your lantern and grow your score. Void shards fall with them: three hits and the lantern goes out.

- **Catch embers** — +10 each; chained catches build a combo multiplier (up to x4)
- **Golden embers** — rare, fast, zig-zagging, worth +50
- **Void shards** — dodge them; a hit costs one of your 3 lives (an Aegis shield blocks one)
- **Power-ups** — Aegis shield (A), Slow spore (S, halves fall speed), Magnet bloom (M, pulls embers to you)
- **Waves** — every 12 embers caught raises the wave: faster falls, denser shards
- **A dropped ember** breaks your combo, so every catch matters

Score at the top, lives as lanterns in the top-left corner, wave number top-right, and a game-over screen with your final score, wave reached, embers caught and best combo.

## Controls

- **← →** or **A / D** or **mouse** — move the keeper
- **Enter / Space / click** — start, restart after game over
- **P** — pause · **M** — mute · **R** — instant restart

## Tech

- Pure static files under `game/` — no build step, no network requests, no external assets
- All art drawn as vector shapes on canvas; all sounds synthesised live with WebAudio
- `main.ts` (Node 22, stdlib only) copies `game/` + `screenshots/` to `/output` and writes `dossier.json` with the vendored `vendor/makefun-game.ts`

## Play it

Serve `game/` with any static server and open `index.html`, e.g.:

```sh
cd game && python3 -m http.server 8080
```

## Screenshots

Real renders of the game running in headless Chrome: title, gameplay, game over.

## License

MIT — see [LICENSE](LICENSE).
