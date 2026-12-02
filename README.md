# Wordforge — forge compound words

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/recx82-ship-it/word-game-20261202/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/recx82-ship-it/word-game-20261202/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game for the make.fun "Build a Word Game People Want to Play" bounty
(u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

Plain words go in. Real compound words come out. Each round deals a rack of
ten plain words; pick two and strike the anvil. When the pair joins into a
real compound word — SUN + FLOWER = SUNFLOWER — you score its length in
points. Forge pairs that share a word with the forge just before them and
the chain grows, paying +4 bonus points per extra link. Every forge attempt
costs one of 14 strikes a round, hit or miss, across 3 rounds with targets
of 40, 50 and 60 points. A hint reveals a pair for −3 points.

## Play

Serve `game/` with any static server (for example `node serve.ts`, then open
http://localhost:8080) and play in a desktop browser. No network requests, no
build step, no assets beyond the code — all art is CSS and all sound is
synthesised with WebAudio.

- **Pick two words:** click them, or press keys 1–0
- **Forge:** click FORGE, or press Enter / Space
- **Hint:** H or the HINT button (−3 pts)
- **Mute:** M — **Clear picks:** Esc — **Play again:** R on the final screen

## Layout

- `game/` — the playable game as static files (`index.html`, `style.css`, `src/*.js`)
- `game/src/words.js` — the wordplay: 60 real compound words from 66 base words
- `game/src/world.js` — rounds, racks, forging, chains and scoring
- `game/src/render.js` — the DOM, the rules overlay and the round/final screens
- `game/src/shots.js` — the deterministic screenshot scenes (`?shot=start|play|end`)
- `screenshots/` — real renders of the game's own code
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` with the vendored make.fun library
- `vendor/makefun-game.ts` — the kit's library, copied unchanged

## Screenshots

The screenshots are staged deterministically from the game's own code:
`?shot=start|play|end&seed=1` plays the real rules forward and freezes the
frame. `1-start.jpg` is the cover — the title screen with the rules.

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=17s3abg9&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
