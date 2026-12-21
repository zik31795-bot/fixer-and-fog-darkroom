# Fixer & Fog — The Night Darkroom

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/zik31795-bot/fixer-and-fog-darkroom/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/zik31795-bot/fixer-and-fog-darkroom/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

![Cover: the whole darkroom in one frame — keypad safe, dial cabinet, chained door, drying-print clue, inventory](screenshots/1-cover.jpg)

A one-room escape game set in a photographer's darkroom at night. You stayed
late to print one last frame; someone chained the door, killed the white
light, and left you the red safelight, three locks, and whatever the room is
willing to confess.

## The three locks (a chained puzzle, no moon logic)

1. **Keypad safe** — four prints drying on a line carry circled digits in
   plain sight. The caption under them is the whole instruction: *the order
   they dried is the order they open.*
2. **Rotary-dial film cabinet** — the safe holds a UV torch. Under violet
   light, numbers bloom on the wall above the cabinet: the dial sequence.
3. **Chained + padlocked door** — the cabinet holds a brass key (and the
   master negative, if you're greedy). The padlock wants the key; the chain
   plate wants a screwdriver, which glints under the developing trays.

Every solution is taught by the room itself, and every lock rewards
understanding the previous one. A developing chart on the wall is an honest
red herring ("times are for film, not for doors").

## Features

- Whole room in a single frame: 3 locks, plain-sight clue, keypad **and**
  rotary dial, inventory bar, timer + score HUD — all legible at a glance.
- Clickable hotspots with zoomed inspection panels; hover labels; item
  pickup flight into the inventory; select-item-then-target item use.
- Wrong-code feedback: shake, buzz, score penalty, and a 10-second alarm
  lockout after three bad codes. Wrong dial stops reset your progress.
- Three clocks: **Relaxed** (no timer, free hints), **Standard** (10:00),
  **Rush** (6:00, double score). Progressive hints that glow only after
  you've stalled for 45 seconds.
- Two escape endings (clean hands vs. stealing the master negative ★) plus
  a fogged-fixer timeout ending; settlement screen with time/score/stats.
- Procedural art only (canvas-drawn room, prints, locks, light), synthesized
  WebAudio sound (keypad beeps, dial ticks, chain rattle, door creak), dust
  motes in the safelight, swaying prints, shimmering chemical trays.
- Fully keyboard-playable: `1–7` inspect hotspots, digits/Backspace on the
  keypad, `←`/`→` turn the dial, `Enter` sets a stop, `H` hint, `Esc` close,
  `R` restart, `M` mute.

## Run it

Static files, no build step, no network requests:

```sh
node serve.ts        # then open http://localhost:8080
```

(or serve `game/` with any static HTTP server and open `game/index.html`.)

## Source layout

| File | Job |
| --- | --- |
| `game/src/main.js` | boot, render loop, mouse/keyboard routing, screenshot states |
| `game/src/state.js` | game state, difficulties, scoring, objectives |
| `game/src/puzzles.js` | the three-lock chain, solutions, item use, hints |
| `game/src/room-art.js` | the one-frame darkroom panorama + hotspots |
| `game/src/zoom-art.js` | close-up panels: prints, keypad, dial, door, sink |
| `game/src/inventory.js` | inventory bar, item icons, pickup flight |
| `game/src/ui.js` | HUD, title, settlement, toasts, button registry |
| `game/src/audio.js` | synthesized WebAudio sound effects |
| `game/src/draw.js` | shared canvas helpers |

Entered in [Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600) on make.fun.
MIT licensed.
