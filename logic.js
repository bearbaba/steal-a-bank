/* Steal a Bank — pure game logic (shared by browser game + node tests) */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.StealLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const PHASES = ['scout', 'grab', 'escape', 'bank', 'upgrade'];
  const PHASE_NEXT = { scout: 'grab', grab: 'escape', escape: 'bank', bank: 'upgrade', upgrade: 'scout' };

  function nextPhase(phase) {
    if (!Object.prototype.hasOwnProperty.call(PHASE_NEXT, phase)) throw new Error('unknown phase: ' + phase);
    return PHASE_NEXT[phase];
  }

  // Heavier bag = slower thief. Greed must cost speed — that IS the game.
  function speedForWeight(baseSpeed, weight, maxWeight) {
    const ratio = Math.max(0, Math.min(1.25, weight / Math.max(1, maxWeight)));
    return Math.round(baseSpeed * (1 - 0.42 * ratio) * 10) / 10;
  }

  function canCarry(weight, itemWeight, maxWeight) {
    return weight + itemWeight <= maxWeight;
  }

  // Detection fills faster when close, slower at cone edge; crouch/sneak halves it.
  function detectionRate(distance, visionRange, sneaking) {
    if (distance >= visionRange) return 0;
    const closeness = 1 - distance / visionRange; // 0 edge → 1 point blank
    const rate = 0.25 + 1.55 * closeness * closeness;
    return Math.round((sneaking ? rate * 0.45 : rate) * 1000) / 1000;
  }

  function angleDiff(a, b) {
    let d = (a - b) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return Math.abs(d);
  }

  function inVisionCone(guard, target, range, halfAngle) {
    const dx = target.x - guard.x, dy = target.y - guard.y;
    const dist = Math.hypot(dx, dy);
    if (dist > range) return { seen: false, distance: dist };
    if (dist < 26) return { seen: true, distance: dist }; // point blank, any facing
    const ang = Math.atan2(dy, dx);
    return { seen: angleDiff(ang, guard.angle) <= halfAngle, distance: dist };
  }

  // Banking: clean getaway (never fully spotted in escape) pays a style bonus.
  function bankValue(bagValue, opts) {
    const o = opts || {};
    let mult = 1;
    if (o.cleanGetaway) mult += 0.25;
    if (o.goldenPig) mult += 0.15;
    if (o.timeLeftRatio >= 0.5) mult += 0.1;
    return Math.round(bagValue * mult);
  }

  // Losing the escape still banks a 20% consolation — a failed heist teaches, not zeroes.
  function consolationValue(bagValue) { return Math.round(Math.max(0, bagValue) * 0.2); }

  // Heat escalates as you grab: every pickup makes guards faster to spot you.
  function heatMultiplier(pickups) { return Math.round((1 + Math.min(10, Math.max(0, pickups)) * 0.09) * 100) / 100; }

  // Scout reveals loot values only within a radius — you must get close to price the haul.
  const REVEAL_RADIUS = 270;
  function lootRevealed(player, item, scouted) {
    return !!scouted && Math.hypot(player.x - item.x, player.y - item.y) <= REVEAL_RADIUS;
  }

  const IFRAME_SECONDS = 1.5; // post-catch invulnerability, no chain-catch
  const VAN_SAFE_RADIUS = 150; // guards may not camp the getaway van

  function caughtPenalty(bagValue, phase) {
    // Caught while grabbing: drop 30%. Caught escaping: drop half. Never zero the run.
    const keep = phase === 'escape' ? 0.5 : 0.7;
    return Math.round(bagValue * keep);
  }

  const UPGRADES = [
    { id: 'sneakers', icon: '👟', name: 'Silent Sneakers', desc: '+12% move speed, guards spot you 25% slower.', cost: 400 },
    { id: 'bigbag', icon: '🎒', name: 'Bottomless Bag', desc: '+60% carry capacity. Greed, unlocked.', cost: 500 },
    { id: 'smoke', icon: '💨', name: 'Smoke Dash', desc: '60% shorter cooldown. Dash removes 60 points of suspicion.', cost: 450 },
    { id: 'magnet', icon: '🧲', name: 'Loot Magnet', desc: 'Nearby loot slides into your bag.', cost: 350 },
    { id: 'grease', icon: '🍌', name: 'Banana Grease', desc: 'Guards who touch you slip and fall for 2.5s.', cost: 550 },
    { id: 'decoy', icon: '🐷', name: 'Decoy Pig', desc: 'Once per heist, a fake pig draws every guard away.', cost: 600 },
  ];

  function applyUpgrade(stats, id) {
    const s = Object.assign({}, stats);
    switch (id) {
      case 'sneakers': s.speed = Math.round(s.speed * 1.12); s.stealth = (s.stealth || 1) * 0.75; break;
      case 'bigbag': s.maxWeight = Math.round(s.maxWeight * 1.6); break;
      case 'smoke': s.dashCooldown = Math.round(s.dashCooldown * 0.4); s.smokeDash = true; break;
      case 'magnet': s.magnet = (s.magnet || 0) + 70; break;
      case 'grease': s.grease = true; break;
      case 'decoy': s.decoy = true; break;
      default: throw new Error('unknown upgrade: ' + id);
    }
    return s;
  }

  const TARGETS = [
    { id: 'piggy', name: 'Piggy Corner', tag: 'Warm-up', guards: 2, lootMult: 1, heat: 1, desc: 'A sleepy savings shop. Learn the ropes, fill the bag.' },
    { id: 'gem', name: 'Gem Vault', tag: 'Spicy', guards: 3, lootMult: 1.7, heat: 2, desc: 'Detour around the roadblock for richer loot.' },
    { id: 'bank', name: 'THE BANK ITSELF', tag: 'Finale', guards: 4, lootMult: 2.6, heat: 3, desc: 'Don\'t rob the bank. Steal the whole bank.' },
  ];

  function lootTable(targetId, run) {
    const t = TARGETS.find(x => x.id === targetId) || TARGETS[0];
    const scale = t.lootMult * (1 + 0.15 * (run - 1));
    const base = [
      { kind: 'coin', value: 60, weight: 1, count: 8 },
      { kind: 'cash', value: 140, weight: 2, count: 5 },
      { kind: 'gem', value: 320, weight: 2, count: 3 },
      { kind: 'crown', value: 650, weight: 4, count: 1 },
      { kind: 'pig', value: 900, weight: 6, count: 1 },
    ];
    return base.map(b => ({ kind: b.kind, weight: b.weight, count: b.count, value: Math.round(b.value * scale / 10) * 10 }));
  }

  function grade(totalBanked, goal) {
    const r = totalBanked / goal;
    if (r >= 1.3) return { rank: 'S', title: 'Legendary Bank Thief' };
    if (r >= 1) return { rank: 'A', title: 'You Stole The Bank' };
    if (r >= 0.7) return { rank: 'B', title: 'Smooth Operator' };
    if (r >= 0.4) return { rank: 'C', title: 'Petty Piggy Pilferer' };
    return { rank: 'D', title: 'Caught On Camera' };
  }

  // Rubric: Gameplay 15, Polish 10, Design 10, Creativity 10, Theme 10, Scope 5 = 60
  function rubricTotal(s) {
    const total = s.gameplay * 1.5 + s.polish + s.design + s.creativity + s.theme + s.scope * 0.5;
    return Math.round(total * 10) / 10;
  }

  return { PHASES, nextPhase, speedForWeight, canCarry, detectionRate, angleDiff, inVisionCone, bankValue, caughtPenalty, consolationValue, heatMultiplier, lootRevealed, REVEAL_RADIUS, IFRAME_SECONDS, VAN_SAFE_RADIUS, UPGRADES, applyUpgrade, TARGETS, lootTable, grade, rubricTotal };
});

