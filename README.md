# The Last Lantern of Brinewick

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/kainze29/last-lantern-of-brinewick/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/kainze29/last-lantern-of-brinewick/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A tiny point-and-click adventure about a dead harbour lamp, a mail boat
coming through the rocks at dusk, and an old ferryman who remembers
exactly how you treated him.

You are Wren, the keeper's kid. The storm took the lamp an hour ago.
Find the cottage key, brew Old Tam a tea to thaw his hands, wipe the
soot from the great lens, fill the tank with oil, fit the crank handle
he mended, and turn it slow and steady before the boat arrives.

## Play

Serve the `game/` folder with any static HTTP server and open it in a
desktop browser:

    python3 -m http.server 8080 --directory game

Then visit http://localhost:8080. No network requests, no libraries:
plain canvas, DOM and synthesised WebAudio sounds.

- Mouse: hover names what will answer, click walks there and uses it.
- Pocket strip below holds what you carry; select a thing, then click
  where it belongs, or just click the place.
- Keys: Space talks, 1/2 choose, H help, P pause, M mute.

## How it is built

- `game/world-data.js` — items, hotspots and their cursor labels
- `game/state.js` — inventory, flags, and Old Tam's memory
- `game/render-scene.js` — the three painted scenes
- `game/render-character.js` — Wren, Old Tam and Biscuit the cat
- `game/dialogue.js` — spoken lines and choices
- `game/audio.js` — synthesised harbour sounds
- `game/main.js` — engine, walking, and the story's actions
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  the output and writes `dossier.json`

Entered in the make.fun bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
MIT licensed.
