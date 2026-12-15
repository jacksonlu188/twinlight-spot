# Twinlight — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jacksonlu188/twinlight-spot/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jacksonlu188/twinlight-spot/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

Two pictures, painted twice — but the twin is never quite honest.

**Twinlight** is a spot-the-difference game with six hand-painted scenes,
every one drawn procedurally on canvas: no image assets, no network, just
layered gradients, silhouettes and glow. Each scene hides 7–10 differences
between the original and its twin — a lantern that changed colour, a cat
that slipped off a roof, a deer missing an antler.

## Scenes

1. **Lantern Night Market** — steam, bunting and a roof cat (10 differences)
2. **Harbor Dawn** — first light, gulls and a lighthouse (7)
3. **Alpine Cabin** — woodsmoke, snowlight and a snowman (8)
4. **Botanical Greenhouse** — glass, monstera leaves and a wandering bee (7)
5. **Retro Arcade** — neon, high scores and a missing stool (8)
6. **Desert Oasis** — palms, still water and a camel (7)

## How to play

- Click either picture to ring a difference. Found differences are ringed
  and numbered on **both** pictures; the counter always shows how many are
  found and how many are still hiding.
- A wrong tap costs **5 seconds** and breaks your combo. Clean streaks
  build the combo multiplier and every find scores more.
- Three **hints** per scene pulse a ring around a hiding difference
  (−50 points each).
- The **magnifier** lens follows your mouse for close inspection.
- Keyboard: **arrow keys** aim the crosshair, **Tab** switches picture,
  **Enter** marks, **H** hint, **Z** magnifier, **P** pause, **R** restart,
  **M** mute.
- Beat the par time for a speed bonus; finish clean for an **S** grade and
  three stars. Best scores and stars are kept per scene.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static file server. The game is
plain HTML/CSS/JavaScript modules under `game/` with no build step and no
external requests; sound effects are synthesised with WebAudio.

`node main.ts` is the make.fun hand-in: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`.

## Layout

- `game/index.html` — page shell, HUD and overlays
- `game/src/art.js` — canvas painting primitives
- `game/src/scenes.js` — the six scenes and their differences
- `game/src/audio.js` — synthesised sound effects
- `game/src/main.js` — game flow, marking, scoring and input

MIT licensed.
