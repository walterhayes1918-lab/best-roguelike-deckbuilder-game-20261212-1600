# THE DEALER'S MOON

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/walterhayes1918-lab/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/walterhayes1918-lab/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

**A roguelike deckbuilder where every card you play turns the enemy's next move.**

Every enemy wears its intent on a six-step **Moon Wheel**. The pointer shows
exactly what it will do when you end your turn — and **each card you play
turns that wheel one step**. Play one card too many and a Guard becomes a
Heavy Strike. Play exactly enough and the monster wastes its turn guarding
the moonlight. No slot is free: every intent bites a little, and every six
wheel-steps the moon waxes and the enemy gains Strength, so stalling is a
slow death. Some cards turn the wheel twice, three times, backwards — or
hold it perfectly still. The number of cards you play *is* the decision.

## How to play

- **Goal:** climb the 9-floor branching map and kill **the Moon Whale**.
- **Combat:** 3 Energy, draw 5, Block resets each turn. **Hover a card to
  preview** where the pointer lands before you commit; click (or press 1–9)
  to play it — the card flies, the wheel ticks round, ink sparks fly.
  **END TURN** (or Space) lets the enemy act on whatever the pointer shows.
  Then the moon moves one step on its own. A three-step coach teaches the
  first fight; the climb runs through three tides — the Shallows, the Reef,
  and Moonfall — each with its own light and monsters.
- **Deckbuilding:** draft 1 of 3 cards after every fight (or skip to stay
  lean), buy and remove cards at shops, rest or upgrade at campfires,
  choose relics from elites and treasure, gamble at events.
- 22 cards, 9 enemies each with its own wheel (incl. the Glass Jelly and
  the Tide Knight), 7 relics, seeded runs
  (`?seed=` in the URL), sound on/off with **M**, new run with **R**.

## Ablation (does the wheel decide outcomes?)

`node ablation.mjs` — same greedy bot, same 3,000 seeds, three worlds:

| world | win rate |
|---|---|
| Wheel on, bot plans where the pointer lands | **33.8%** |
| Wheel on, bot ignores the wheel | 0.2% |
| Wheel removed (intent fixed, cards can't move it) | 16.9% |

Planning the wheel is the difference between winning and drowning.

## Run locally

The game is a static page with no external requests — open `game/index.html`
through any static server, or just play the submitted build offline.
Fonts (Playfair Display, Inter) are subset and bundled under `game/`.
