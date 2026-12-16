# STEAL A BANK — Game Design Document

**Jam:** The Sandbox "Steal a…" Game Jam (itch.io) · **Deadline:** 22:00 04/01/2027 (VN) / 15:00 UK
**Cash pool:** 10,000 USD · 15 prizes (3,000 / 2,000 / 1,500 / 1,000 / 750 + 5 special × 250 + 5 honourable × 100)
**Judging:** industry jury, rubric 60 pts, gameplay ×1.5, **no likes/follows**. Solo not penalised. Original IP only.
**Final entry:** built & published in The Sandbox Studio. This repo is the playable web prototype that proves the loop first.
**Win probability (from sweep report):** 8–14% for at least one cash prize · EV ≈ 55–95 USD.

## 1. The hook (one sentence)

> **Don't rob the bank. Steal the whole bank.**

Every other entry will rob a vault. We escalate the joke across 3 heists —
piggy bank → gem vault → **the building itself, on wheels, chasing you to the getaway van** —
while the core decision stays razor sharp: **greed is heavy.** Every dollar in the bag
slows the thief, so the whole game is one repeated, readable choice: *one more gem, or run?*

Target special prizes (solo-safe): **Best Getaway** (building-on-wheels finale),
**Best Haul** (bag-weight economy), **Smoothest Operator** (clean-getaway bonus system).
Best Multiplayer is deliberately skipped (marked N/A for solo, no penalty).

## 2. Core loop — Scout → Grab → Escape → Bank → Upgrade (×3 heists, ≈3 minutes)

| Phase | Player does | Tension / decision | Prototype implementation |
|---|---|---|---|
| 🔭 **Scout** | Picks 1 of 3 targets (risk/reward cards), stands on a lookout ring to reveal loot values (`???` → `$`) | Commit to a risk level before seeing exact values | Target cards with guard count + loot pool; lookout rings |
| 🎒 **Grab** | Sneaks past patrol vision cones, fills the bag | **Weight vs speed**: full bag = −42% speed; golden pig = instant alarm; press E to leave early | Detection meter (distance-based, sneak halves it), dash, bag capacity 14 |
| 🚨 **Escape** | 35 s sprint to the getaway van, all guards chase | Route choice under pressure; dash through gaps; caught = drop 50% | Alarm vignette, timer, chase AI, caught penalty never zeroes the run |
| 🏦 **Bank** | Watch the haul count up with bonuses | Clean getaway +25% · golden pig +15% · fast escape +10% (stack to ×1.5) | Animated count-up + itemised bonus note |
| ⬆️ **Upgrade** | Spend banked cash on 1 of 3 upgrades — or hoard | Spending fights the $6,000 goal: power now vs score later | 6 upgrades (below), priced $350–$600 against the goal |

**Session goal:** bank **$6,000 across 3 heists** → rank D/C/B/A/S ("Legendary Bank Thief" at $7,800+).
Heist 3 unlocks **THE BANK ITSELF**; in the Studio version the finale loot is the building deed —
grabbing it puts the bank on wheels and it rolls after you during Escape (Best Getaway moment).

## 3. Systems & tuning (all numbers live in `logic.js`, covered by tests)

- **Targets:** Piggy Corner (2 guards, loot ×1.0) · Gem Vault (3 guards, ×1.7) · THE BANK ITSELF (4 guards, ×2.6, heist 3 only). Loot pool scales +15%/heist (Piggy run 1 pool $3,690 → Bank run 3 pool $12,430; bag capacity is the real limiter).
- **Loot:** coin $60/w1 · cash $140/w2 · gem $320/w2 · crown $650/w4 · golden pig $900/w6 (triggers alarm). Value density rewards routing, pig rewards nerve.
- **Speed:** `speed = base × (1 − 0.42 × weight/maxWeight)` — a full bag is visibly, feelably slower; HUD shows live speed %.
- **Detection:** fill rate `0.25 + 1.55 × closeness²` /s inside a 175px, ±0.62 rad cone; sneak (C) cuts it 55%. ≈1 s point-blank to be spotted, >2.5 s at cone edge — fair stealth window, verified by unit test.
- **Caught:** Grab phase −30% of bag, Escape −50% + respawn mid-route. Failure costs, never ends, the run — jury sees the full loop even on a bad play.
- **Upgrades:** 👟 Silent Sneakers $400 · 🎒 Bottomless Bag $500 · 💨 Smoke Dash $450 · 🧲 Loot Magnet $350 · 🍌 Banana Grease $550 (guards slip) · 🐷 Decoy Pig $600 (Q draws all guards). Each changes a verb, none is a flat +score.
- **Controls:** WASD/arrows, Shift/Space dash, C sneak, E run, Q decoy; touch drag + DASH button. One-thumb readable for mobile judges.

## 4. Why this wins points (rubric mapping, 60 pts)

| Criterion | Max | How Steal a Bank earns it | Prototype self-score* | Studio target |
|---|---:|---|---:|---:|
| Gameplay & engagement (×1.5) | 15 | One decision (greed vs speed) repeated under rising heat; 3-heist arc in 3 min; bonuses reward mastery | 9.0 → 13.5 | 9.5 → 14.3 |
| Polish & execution | 10 | Phase tracker, banners, objective line, particles, synth SFX, count-up banking, rank screen | 9.0 | 9.5 |
| Design & cohesion | 10 | Every system serves the weight joke: bag grows on your back, HUD speed %, upgrade prices vs goal | 9.5 | 9.5 |
| Creativity & originality | 10 | "Steal the building" escalation + golden-pig alarm + banana grease; not another vault robbery | 9.0 | 9.5 |
| Use of theme | 10 | Scout→Grab→Escape→Bank→Upgrade is literally the jam's suggested loop, all five phases playable | 10 | 10 |
| Scope & completeness (×0.5) | 5 | Full session: menu → 3 heists → upgrades → rank → replay; no dead ends | 8.0 → 4.0 | 9.0 → 4.5 |
| **Total** | **60** | | **55.0 / 60** | **57.3 / 60** |

\* Self-score of the web prototype as-is (2D canvas, emoji art). UI/UX alone self-scored **9.5/10**:
sidebar loop tracker + bag/heat/goal always visible, one objective sentence at a time, every phase
announced. Deductions: emoji instead of authored art (−0.3), no settings/accessibility toggles (−0.2).
The Studio build must beat 55, not just match it — 3D voxel bank + building-on-wheels finale is where
Polish/Creativity/Scope points are bought. **Gate: do not submit below a re-scored 55/60 in Studio.**

## 5. Art & audio direction (Studio build)

- Voxel night plaza, warm gold bank vs cool blue streets (prototype palette carries over 1:1).
- Thief with an oversized, visibly swelling bag; guards with readable vision cones (keep cones — judges must *see* stealth).
- One Meshy AI-generated asset minimum (eligible for **Best Use of Meshy AI**, combinable with cash prize): golden pig statue / bank-on-wheels.
- SFX: coin/gem/pig/alarm/bank arpeggio — prototype synth cues are the spec; recreate or replace with library sounds.

## 6. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Studio editor can't express vision cones / weight-speed | Kill criteria before 18/12 (see PORT-PLAN.md); fallback: proximity detection + bag-size speed tiers |
| Payout/KYC for Vietnam unconfirmed | Confirm before >1 day of Studio work (Pham task, PORT-PLAN.md) |
| Jury bounces off controls in first 30 s | Heist 1 is a 2-guard tutorial by design; objective line always on screen |
| Scope creep (multiplayer, more maps) | Frozen scope: 1 plaza, 3 targets, 6 upgrades. Polish > content |
