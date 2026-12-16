# 🏦 STEAL A BANK

**Don't rob the bank. Steal the whole bank.**

A 3-minute steal-and-escape game: **Scout → Grab → Escape → Bank → Upgrade**, across 3 heists.
Greed is heavy — every dollar in your bag slows you down. Bank **$6,000** before the guards bank you.

![Gameplay](assets/screenshot-gameplay.png)

## Play

Open `index.html` in any browser (or the GitHub Pages link). No build step, no dependencies.

- **WASD / arrows** move · **Shift/Space** dash · **C** sneak · **E** run (start escape) · **Q** decoy pig
- Touch: drag to move, tap DASH
- Stand on a 🔭 lookout to reveal loot values. The 🐷 golden pig triggers the alarm.
- Bonuses: clean getaway +25% · golden pig +15% · fast escape +10%
- `?demo=1` loads a mid-heist demo state (used for screenshots)

## Why this exists

Playable web prototype proving the loop for **The Sandbox "Steal a…" Game Jam**
(10,000 USD cash, 15 prizes, jury-scored gameplay, deadline 04/01/2027).
The final entry is built and published in The Sandbox Studio — see [GDD.md](GDD.md)
for design + rubric scoring and [PORT-PLAN.md](PORT-PLAN.md) for the port schedule and kill criteria.

## Structure

| File | What |
|---|---|
| `index.html` | The game (canvas + HUD, sidebar loop tracker) |
| `logic.js` | Pure game logic: phases, weight/speed, detection, banking, upgrades, loot, rubric |
| `tests/logic.test.mjs` | 12 unit tests — `node --test tests/logic.test.mjs` |
| `GDD.md` | Game design document, tuning, rubric self-score 55/60 (prototype) |
| `PORT-PLAN.md` | Studio port schedule, kill criteria before 18/12, submission checklist |
| `assets/` | Screenshots (real gameplay, headless Chrome) |

Original IP. Solo. No likes were farmed in the making of this game.
