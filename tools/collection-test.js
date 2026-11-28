const { test } = require('node:test');
const assert = require('node:assert/strict');
const { rewardSignal, EvidenceGate } = require('../src/collection/evidence');
test('English reward text requires sufficient OCR confidence', () => {
  assert.equal(rewardSignal('Obtained\nPrimogem × 5', 86), 'Primogem reward text');
  assert.equal(rewardSignal('Hydroculus 1', 90), 'Oculus pickup text');
  assert.equal(rewardSignal('Primogem 5', 32), null);
  assert.equal(rewardSignal('Mora 200\nSweet Flower 1', 95), null);
  assert.equal(rewardSignal('Primogem', NaN), null);
});
test('stale OCR cannot follow the player to another marker or profile', () => {
  const g = new EvidenceGate();
  assert.equal(g.snapshot(0), null);
  g.setMarker(1); const s = g.snapshot(1000);
  g.setMarker(2); assert.equal(g.accept(s, 1100), false);
  g.setMarker(1); assert.equal(g.accept(s, 1200), false);
  const current = g.snapshot(1500); g.reset(); g.setMarker(1);
  assert.equal(g.accept(current, 1600), false);
});
test('expires slow results and debounces persistent reward text', () => {
  const g = new EvidenceGate(); g.setMarker(1);
  assert.equal(g.accept(g.snapshot(1000), 6001), false);
  assert.equal(g.accept(g.snapshot(7000), 7100), true);
  assert.equal(g.accept(g.snapshot(7500), 7600), false);
  assert.equal(g.accept(g.snapshot(18000), 18100), true);
});
