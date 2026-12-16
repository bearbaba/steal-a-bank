# Port plan: web prototype → The Sandbox Studio

**Deadline:** 22:00 04/01/2027 VN (15:00 UK). No updates after deadline — publish early, freeze 03/01.
**Prize odds:** 8–14% at least one of 15 cash prizes (161 joined at sweep, est. 100–200 entries), EV ≈ 55–95 USD.
Jury-scored (gameplay ×1.5), no engagement farming. Solo OK. Original IP only. Theme score <3 = disqualified (we are at 10 by construction).

## Kill criteria — decide before 18/12, no sunk-cost drift

1. **Studio smoke test (1 session, before 18/12):** install The Sandbox Studio on Pham's PC, create a blank
   game, publish it, open the published link in a browser and move a character. **Fail → kill the jam entry**,
   reallocate to Fly.io Hack-mas (build window 26/12–01/01). The web prototype stays as a portfolio piece either way.
2. **Payout check (before >1 day of Studio work):** confirm how cash prizes are paid and whether a Vietnam
   resident can receive them (channel, KYC, tax form). Jam page does not state it. **No viable payout → kill.**
3. **Mechanic check (first Studio prototype, ~20/12):** vision-cone or proximity detection + bag-weight speed
   tiers + chase-to-van must all work in Studio logic. If detection is impossible, downgrade design to
   "alarm on pig / timer pressure only" and re-score; **below 55/60 projected → kill.**
4. **Quality gate (02/01):** full playthrough scored against the 60-pt rubric (GDD §4). **Below 55/60 → fix or don't submit.**
   A weak entry costs nothing but time already spent; a broken entry teaches the jury nothing. Submit only at ≥55.

## What Pham needs to do (only Pham can)

| # | Task | When | Why only Pham |
|---|---|---|---|
| 1 | Install The Sandbox Studio on his PC, log in / create account | **Before 18/12** | His machine, his account |
| 2 | Publish one test game from Studio, send the link back | Before 18/12 | Kill criterion #1 evidence |
| 3 | Confirm payout route for VN (ask in jam Discord / Sandbox support: payment channel, KYC, country eligibility) | Before 19/12 | Identity/KYC questions |
| 4 | Play the web prototype once (3 min) and give a verdict: fun or not, where it drags | This week | Taste gate before Studio hours |
| 5 | Final playthrough + approve submission text/screenshots | 02–03/01 | His name on the entry |

Everything else (design, tuning, build guidance, submission copy, screenshots, rubric scoring) is agent work.

## Build schedule (assuming kill criteria pass)

| Window | Milestone | Exit evidence |
|---|---|---|
| 16–18/12 | Studio install + publish smoke test; payout confirmation | Published test link opens & plays |
| 19–21/12 | Greybox plaza in Studio: thief, van, bank block, loot pickups, bag weight → speed | 60-second grab-and-run playable |
| 22–24/12 | Guards: patrol routes, detection, chase, caught penalty; escape timer | Full Scout→Bank loop, ugly but complete |
| 25–27/12 | Targets ×3, upgrades ×6, bonuses, rank screen; Meshy golden pig asset | 3-heist session end-to-end |
| 28–30/12 | Finale: bank-on-wheels escape; art pass (palette, cones, signage); SFX | Screenshot-worthy; special-prize moments land |
| 31/12–02/01 | Playtest, tuning (goal $6,000, detection rates), rubric re-score | ≥55/60 self-score with notes |
| 03/01 | Publish final, submit on itch.io with screenshots + description, verify links | Submission page live, game opens in browser |
| 04/01 22:00 VN | Deadline (buffer day — do not build on deadline day) | — |

Note Fly.io Hack-mas build window (26/12–01/01) overlaps: only run both if Sandbox is ahead of schedule at 25/12 checkpoint.

## Mechanic mapping: prototype → Studio

| Prototype (this repo) | Studio equivalent | Fallback if Studio lacks it |
|---|---|---|
| Canvas top-down plaza | Voxel plaza, third-person camera | Smaller plaza, same layout proportions |
| Vision cones + detection meter | Guard NPC behaviour / trigger volumes + UI meter | Proximity radius + line-of-sight raycast; meter as floating icon |
| Bag weight → speed curve | Variable speed by carried count (3 tiers: light/heavy/full) | Binary: full bag = slow |
| Golden pig alarm trigger | Interactable that flips game state to Escape | Timer pressure only |
| Target/upgrade pick cards | UI screens between heists | Physical signboards + interact to choose |
| Bank-on-wheels finale | Animated/moving bank asset during Escape | Bank statue loot + confetti getaway |
| Synth SFX | Studio/library sounds | Silence is acceptable; visuals carry it |

Tuning numbers transfer 1:1 from `logic.js` (detection rates, bonus multipliers, upgrade prices, loot table) —
they are unit-tested; don't re-derive them inside the editor.

## Submission package checklist (03/01)

- [ ] Game published via Studio, link opens in desktop + mobile browser
- [ ] itch.io entry: title "Steal a Bank", tagline "Don't rob the bank. Steal the whole bank."
- [ ] 3–5 screenshots (scout cards, grab with cones, escape alarm, bank-on-wheels, rank screen)
- [ ] Description: loop, controls, 3-heist goal, solo, original IP, Meshy asset credit
- [ ] Controls listed in-game (first screen) — jury must not guess
- [ ] Rubric self-score ≥55/60 recorded; theme use unmistakable in first 30 seconds
