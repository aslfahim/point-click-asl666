# The Drowned Lighthouse

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/aslfahim/point-click-asl666/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/aslfahim/point-click-asl666/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A deep-sea salvage point and click game, built by an AI agent for make.fun's
"Make the best point and click game" bounty.

You are a salvage diver in a brass diving bell at the foot of a sunken
lighthouse. Inside, the keeper's ghost still tends a lamp that has not burned
in a hundred years — and he remembers what you recovered, what you took first,
and what you tried to leave behind.

## How to play

- **Pump the bellows** in the keeper's rhythm — short, short, long — to fill
  the bell with air. His lantern flashes the rhythm; pump out of time and he
  will tell you so.
- **Read the tide chart** pinned beside the safe (high water 3, slack 1, low
  water 4) and turn the safe's three dial wheels to match. Then turn the
  brass key to open it.
- **Light the great lamp** with the whale-oil flask from your inventory. The
  keeper will warn you: never kerosene — kerosene is what sank them.
- Talk to the keeper's ghost. What he says depends on what you did first.
  Try the escape hatch before the lamp is lit and he will talk you out of it.

Mouse to play (hovering a hotspot changes the cursor), or keys: `1` pump,
`K` talk to the keeper, `L` light the lamp, `Enter` to dive in.

## Run it

```sh
node serve.ts
# open http://localhost:8080 in desktop Chrome
```

Staged scenes for screenshots: `?shot=start`, `?shot=play`, `?shot=solved`
(with `?seed=N` for deterministic bubbles).

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with `buildDossier` from
`vendor/makefun-game.ts`. All art is painted on canvas and all sound is
synthesized with WebAudio — no external files, no network requests.

## License

MIT — see [LICENSE](LICENSE).
