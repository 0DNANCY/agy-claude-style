# Clawd Care Guide

**Clawd** is a dual-layer pixel crab companion driven by [`crab-assets.js`](../crab-assets.js), [`mascot-core.js`](../mascot-core.js), and [`pet-eggs.js`](../pet-eggs.js), perched on the top-right corner of the composer.

<p align="center">
  <img src="../assets/clawd-moods.svg" alt="Clawd 5 Iconic Pixel Moods" width="840" />
</p>

> [!TIP]
> **Works without CDP too.** Even when CDP is disabled, the Control Room header includes the Clawd Co-Pilot Stage, cockpit vital bar, and 48px Bug-Catcher mini-game — all driven by local signals with zero upstream requests and zero model tokens.

## Interactions & Easter Eggs

| Interaction / Easter Egg | How to Trigger | Clawd's Reaction |
| --- | --- | --- |
| Poke & Tickle | Click left/right side, 4 clicks within `450ms`, or 10 pokes in 5s | `poke-left` / `poke-right` → `tickle` laugh → "Pinch Warning" grump (pat head or feed iced americano to make up) |
| Head Pat | Sweep cursor left-right over Clawd's head 3+ times without clicking | Purrs with floating pixel hearts, building local affinity |
| Drag & Relocate | Hold left button and drag along the composer top edge | Tilts with drag inertia (`drag`) and settles at the new spot (right-click to reset) |
| Feed & Quick Menu | Right-click Clawd or use Control Room quick buttons | Iced Americano (10-min `1.25x` boost), Cache Cookie (`/compact` reminder), Fish Treat, Rubber Duck, or Lo-Fi Music |
| Konami Disco | Outside text inputs, press `Up Up Down Down Left Right Left Right B A` | 8s 8-bit neon disco mode + unlocks hidden accessory "Konami Neon Shades" |
| Cockpit Hook Sync | Official `hooks.json` guardrails & local read-only telemetry | `building`, `conducting`, `compacting`, `notification`, test red-to-green confetti, cache cooling alert |
| Dev Culture & Holidays | Local draft keywords, system clock, or home ripple | Sweats on dangerous commands (`git push --force`, `rm -rf`), Friday 16:00+ deploy meme, late-night sleep cap, 90m stretch reminder, seasonal hats (1024 / Lunar New Year / Halloween / Christmas), April Fools upside-down, home ripple surfing, 48px Bug-Catcher game |
| SVG Pixel Wardrobe | Unlocked through healthy coding habits (never induces token burn) | Scholar Hat, Swarm Bowtie, Breaker Badge, Tidy Sash, Nightcap, Green-Streak Crown, Rubber Duck, Neon Shades — 5 languages x 3 personalities (`cozy`, `tsundere`, `zen`) |

## All 19 Dual-Layer Sprite Animations

- **Idle & Ambient**: `idle`, `idle-look`, `idle-wave`, `idle-laptop`
- **Working**: `thinking`, `typing`, `building`, `compacting`, `music`, `conducting`
- **Moods & Sleep**: `happy`, `notification`, `error`, `sleeping`, `waking`
- **Interactions**: `poke-left`, `poke-right`, `tickle`, `drag`
