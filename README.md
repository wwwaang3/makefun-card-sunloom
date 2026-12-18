# SUNLOOM

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/wwwaang3/makefun-card-sunloom/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/wwwaang3/makefun-card-sunloom/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**SUNLOOM** is an offline sunlit botanical-clockwork tactical card duel built for desktop browsers with zero external assets, zero build step, and procedural HTML5 Canvas 2D art and Web Audio sound synthesis.

## Overview & Rules

- **Goal**: Reduce your rival's HP from `30` to `0` before they reduce yours to `0`.
- **Resources**: Begin each turn with `4` Energy (up to `6` via Briar threads) and draw up to `5` cards (max hand `6`).
- **Telegraphed Rival Intent**: Your rival holds a visible `4`-card hand and reveals `1–2` face-up Intent Cards each round so you can read incoming damage, ward, or shatter effects and counter them.
- **Four Suits (Color + Geometric Emblem)**:
  - **Solar** (Amber, 8-Point Sunburst): Precision strikes and tempo.
  - **Tide** (Sapphire, Crescent Wave): Ward armor, draw, and parry reflection.
  - **Briar** (Emerald, Three-Lobe Leaf): Regeneration, extra energy, and thorns.
  - **Ember** (Crimson, Twin Flame): Ward shatter, piercing burn, and burst damage.
- **Suit Resonance (2+ of same suit in a turn)**:
  - **Solar**: `+3` Bonus Strike
  - **Tide**: `+4` Ward and Draw `1`
  - **Briar**: `+3` HP and `+1` Energy
  - **Ember**: All attacks ignore Rival Ward this turn
- **Woven Cross-Suit Synergies (adjacent cards on the center Loom)**:
  - `Briar -> Solar` (**SUNBLOOM**): Doubles your next Attack value
  - `Tide -> Ember` (**STEAMFLARE**): Shatters Rival Ward and deals `+3` splash damage
  - `Ember -> Briar` (**ASHROOT**): Gain `+2` Energy and Draw `1` card
  - `Solar -> Tide` (**MIRROR PRISM**): Reflects `50%` of Rival's telegraphed Attack

## Controls

- **Mouse**: Hover hand cards to inspect, click a playable card (or click a rival / play button on Title / End screens) to act, click `END TURN` to resolve Rival intents.
- **Keyboard**:
  - `1`–`6`: Play (or focus/play) hand card by slot
  - `Left` / `Right`: Cycle selected card in hand
  - `Enter` / `Space`: Play selected card or confirm/start screen CTA
  - `E`: End turn
  - `H`: Toggle quick combo guide overlay
  - `M`: Mute / unmute procedural Web Audio
  - `R`: Rematch / reset duel

## Local Play & Dossier Verification

```bash
node serve.ts
# Open http://localhost:8080

mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
