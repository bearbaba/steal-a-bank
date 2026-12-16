import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const L = require('../logic.js');

test('loop order is Scout→Grab→Escape→Bank→Upgrade→Scout', () => {
  assert.deepEqual(L.PHASES, ['scout', 'grab', 'escape', 'bank', 'upgrade']);
  let p = 'scout'; const seen = [p];
  for (let i = 0; i < 5; i++) { p = L.nextPhase(p); seen.push(p); }
  assert.deepEqual(seen, ['scout', 'grab', 'escape', 'bank', 'upgrade', 'scout']);
  assert.throws(() => L.nextPhase('menu'));
});

test('greed costs speed: full bag is ~42% slower, empty bag full speed', () => {
  assert.equal(L.speedForWeight(215, 0, 14), 215);
  assert.ok(L.speedForWeight(215, 14, 14) < 215 * 0.6);
  assert.ok(L.speedForWeight(215, 7, 14) > L.speedForWeight(215, 14, 14));
});

test('carry capacity gates the golden pig decision', () => {
  assert.equal(L.canCarry(8, 6, 14), true);
  assert.equal(L.canCarry(9, 6, 14), false);
});

test('detection: close fills fast, edge slow, sneak halves, out of range zero', () => {
  assert.equal(L.detectionRate(200, 175, false), 0);
  assert.ok(L.detectionRate(20, 175, false) > L.detectionRate(150, 175, false));
  assert.ok(L.detectionRate(80, 175, true) < L.detectionRate(80, 175, false) * 0.5);
  // ~1s point-blank to spot, >3s at cone edge: fair stealth window
  assert.ok(1 / L.detectionRate(20, 175, false) < 1.2);
  assert.ok(1 / L.detectionRate(160, 175, false) > 2.5);
});

test('vision cone respects facing and range', () => {
  const g = { x: 0, y: 0, angle: 0 };
  assert.equal(L.inVisionCone(g, { x: 100, y: 0 }, 175, 0.62).seen, true);
  assert.equal(L.inVisionCone(g, { x: -100, y: 0 }, 175, 0.62).seen, false);
  assert.equal(L.inVisionCone(g, { x: 300, y: 0 }, 175, 0.62).seen, false);
  assert.equal(L.inVisionCone(g, { x: -10, y: 0 }, 175, 0.62).seen, true); // point blank
});

test('bank bonuses reward clean, pig, fast — and stack', () => {
  assert.equal(L.bankValue(1000, {}), 1000);
  assert.equal(L.bankValue(1000, { cleanGetaway: true }), 1250);
  assert.equal(L.bankValue(1000, { cleanGetaway: true, goldenPig: true, timeLeftRatio: 0.8 }), 1500);
  assert.equal(L.bankValue(0, { cleanGetaway: true }), 0);
});

test('caught penalty never zeroes the run', () => {
  assert.equal(L.caughtPenalty(1000, 'grab'), 700);
  assert.equal(L.caughtPenalty(1000, 'escape'), 500);
});

test('every upgrade applies a real, distinct effect', () => {
  const base = { speed: 215, maxWeight: 14, dashCooldown: 1600, stealth: 1, magnet: 0 };
  assert.ok(L.applyUpgrade(base, 'sneakers').speed > base.speed);
  assert.ok(L.applyUpgrade(base, 'bigbag').maxWeight > base.maxWeight);
  assert.ok(L.applyUpgrade(base, 'smoke').dashCooldown < base.dashCooldown);
  assert.ok(L.applyUpgrade(base, 'magnet').magnet > 0);
  assert.equal(L.applyUpgrade(base, 'grease').grease, true);
  assert.equal(L.applyUpgrade(base, 'decoy').decoy, true);
  assert.equal(base.speed, 215); // pure, no mutation
  assert.throws(() => L.applyUpgrade(base, 'nope'));
  for (const u of L.UPGRADES) assert.ok(u.cost >= 300 && u.cost <= 650, u.id + ' priced vs goal');
});

test('targets escalate: more guards, richer pool, finale richest', () => {
  const pools = L.TARGETS.map(t => L.lootTable(t.id, 1).reduce((a, r) => a + r.value * r.count, 0));
  assert.ok(pools[0] < pools[1] && pools[1] < pools[2]);
  assert.ok(L.TARGETS[0].guards < L.TARGETS[2].guards);
  // goal $6,000 must be reachable but not trivial across 3 heists
  const goodRun = pools[0] * 0.55 + pools[1] * 0.55 + pools[2] * 0.55;
  assert.ok(goodRun > 6000, 'reachable: ' + goodRun);
  const lazyRun = pools[0] * 0.25 * 3;
  assert.ok(lazyRun < 6000, 'not trivial: ' + lazyRun);
});

test('grades map banked/goal to ranks', () => {
  assert.equal(L.grade(8000, 6000).rank, 'S');
  assert.equal(L.grade(6000, 6000).rank, 'A');
  assert.equal(L.grade(1000, 6000).rank, 'D');
});

test('rubric weights sum to 60 max', () => {
  assert.equal(L.rubricTotal({ gameplay: 10, polish: 10, design: 10, creativity: 10, theme: 10, scope: 10 }), 60);
  assert.equal(L.rubricTotal({ gameplay: 5, polish: 5, design: 5, creativity: 5, theme: 5, scope: 5 }), 30);
});

test('index.html ships the full loop UI (no dead phases)', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  for (const s of ['SCOUT', 'GRAB', 'ESCAPE', 'BANK', 'UPGRADE', 'STEAL A', 'logic.js', 'demo'])
    assert.ok(html.toUpperCase().includes(s.toUpperCase()), 'missing ' + s);
  for (const id of ['menuOverlay', 'pickOverlay', 'bankOverlay', 'endOverlay', 'game'])
    assert.ok(html.includes('id="' + id + '"'), 'missing #' + id);
});

test('consolation banks 20% on a lost escape, never negative', () => {
  assert.equal(L.consolationValue(1000), 200);
  assert.equal(L.consolationValue(0), 0);
});

test('heat escalates with every grab, capped', () => {
  assert.equal(L.heatMultiplier(0), 1);
  assert.ok(L.heatMultiplier(5) > 1.4);
  assert.equal(L.heatMultiplier(99), L.heatMultiplier(10));
});

test('scout reveals loot only within radius', () => {
  const p = { x: 0, y: 0 };
  assert.equal(L.lootRevealed(p, { x: 100, y: 0 }, true), true);
  assert.equal(L.lootRevealed(p, { x: 600, y: 0 }, true), false);
  assert.equal(L.lootRevealed(p, { x: 100, y: 0 }, false), false);
  assert.equal(L.IFRAME_SECONDS, 1.5);
  assert.ok(L.VAN_SAFE_RADIUS >= 140);
});
