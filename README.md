# 🏮 LANTERNFALL DUEL — 84 cards, 6 suits, 8 champions, 6 modes, 12 relics, 40-stage lantern road

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/farah2222/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/farah2222/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Light your lantern. Snuff theirs. An original card battler on the last road of the year —
every card name, suit, champion, ability, portrait and sound is original to this game,
drawn and synthesized procedurally in code. No image files, no audio files, no network.

## What's inside (all counts verified by tests)

- **84 unique cards** across **6 original suits** (Ember ♨, Tide ≋, Grove ❧, Gale ༄, Stone ⬢, Star ✦) —
  14 per suit, creatures + spells, Common→Legendary, cost curve 1–9
- **12 keywords**, all implemented in the engine: Guard, Swift, Venom, Shield, Draw, Heal,
  Burn, Freeze, Rally, Drain, Echo, Surge
- **8 champions** with distinct two-suit decks, hero powers, AI difficulty/aggression,
  procedural portraits and speech lines (Kael the Kilnkeeper … Noct, Lantern Thief)
- **6 modes**: Lantern Road (**40-stage campaign** with relic drafting), Quick Duel,
  Lantern Draft (pick 1 of 3 × 20), Daily Seed, **12 Puzzle Duels** (find lethal this turn),
  Endless Lanterns (survival waves)
- **12 relics** draftable in campaign/endless; 6 starter-deck archetypes; full codex
  browser for all 84 cards (filter by suit/kind, search)
- Complete duel engine: energy curve, 5-slot boards, summoning sickness, Guard targeting,
  hero powers, hero shield, fatigue, seeded RNG (deterministic daily + screenshots),
  greedy value-trading AI with lethal detection
- Synthesized WebAudio SFX + ambient pad, particles, floating damage, duel log,
  keyboard (1–9, E, H, F, Esc) + mouse, pause/help, localStorage stats & campaign progress

## How to play

Open `game/index.html` in desktop Chrome (any static server works; no network needed).
Pick a mode. In a duel: click a glowing card to play it, click a ready (green) creature
then its target, click the enemy hero row to strike face. Guards must be attacked first.
Reduce the enemy lantern (life) to 0.

Screenshot states: `game/index.html?shot=title|duel|codex|victory|defeat&seed=7`

## Verify

```bash
node tests/run.mjs        # 563 assertions: counts, keywords, hero powers, relics,
                          # brute-force puzzle solutions, full simulated duels
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

Architecture: `game/js/data.js` (84 cards) · `modes.js` (champions/relics/campaign/puzzles) ·
`engine.js` (pure, cloneable, deterministic) · `ai.js` · `render.js` (procedural SVG art) ·
`audio.js` (synth) · `main.js` (screens/input). MIT licensed.
