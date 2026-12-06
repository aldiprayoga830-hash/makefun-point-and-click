# The Lampkeeper's Storm

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/aldiprayoga830-hash/makefun-point-and-click/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/aldiprayoga830-hash/makefun-point-and-click/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A short, complete point-and-click adventure painted entirely on canvas — no
libraries, no image files, no network. A storm has blown the great lamp dark,
old keeper Bram has twisted his ankle, and a ship is due past the rocks at
midnight. You are Wren, the apprentice. Relight the lamp.

Explore five hand-painted scenes — the keeper's cottage, the rainy cliff yard,
the boathouse, the lamp room and the gallery balcony — and work through a
story puzzle chain: warm Bram by the fire, earn his brass key, free the stuck
oil tap with a wrench, clean the sooty lens, bribe a stubborn gull with a
fish, and crank the beam back to life before the ship reaches the rocks.
Bram remembers how you spoke to him and what you did for the gull, and he
says so at the end.

## How to play

- **Click the floor** to walk there. **Click a hotspot** to walk to it and
  use it; hover to see what can be touched.
- **Verb bar** (bottom): Walk / Look / Use / Talk. Look examines things,
  Talk opens dialogue with choices.
- **Inventory** (bottom right): click an item, then click a hotspot or
  another item to combine them. The sentence line shows what you are about
  to do ("Use wrench with oil drum").
- **Keys:** `Esc` closes dialogue, `1`–`3` pick dialogue choices, `M` mutes.
- Progress is saved automatically in your browser (localStorage); the title
  screen offers **Continue** when a save exists.
- Sound is synthesized live with WebAudio: rain, fire crackle, a gull with
  opinions, the crank ratchet, and the ship's horn.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or just open `game/index.html` in a browser — everything is static and
self-contained. `node main.ts` builds the make.fun entry (copies `game/` and
`screenshots/` to `$MAKEFUN_OUTPUT_DIR` or `/output` and writes
`dossier.json`).

## Source layout

One clear job per file under `game/src/`: `state.js` (game state, save/load),
`scenes.js` (hotspots and puzzle logic), `art-cottage.js`, `art-outside.js`,
`art-lamp.js` (painted scenes), `character.js` (Wren and Bram),
`dialogue.js` (speech and choices), `inventory.js` (items and icons),
`audio.js` (synthesized sound), `input.js` (mouse, verbs, walking),
`shots.js` (staged states for the screenshots), `main.js` (boot and loop).

<sub>Entered on [make.fun](https://make.fun/?ref=nj3vq9dq&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
