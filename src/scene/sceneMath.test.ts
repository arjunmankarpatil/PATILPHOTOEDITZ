import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp01,
  computeLayerOffsets,
  getFinishPreset,
  getViewPreset,
  LAYER_SPECS,
} from './sceneMath';

test('clamp01 bounds values cleanly', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(1.8), 1);
  assert.equal(clamp01(0.42), 0.42);
  assert.equal(clamp01(Number.NaN), 0);
});

test('computeLayerOffsets preserves symmetric Z ordering when assembled or exploded', () => {
  const assembled = computeLayerOffsets(0, null);
  const exploded = computeLayerOffsets(1, null);

  assert.equal(assembled.length, LAYER_SPECS.length);
  assert.equal(exploded.length, LAYER_SPECS.length);

  // Layer 4 should be strictly in front of Layer 0
  assert.ok(assembled[4].z > assembled[0].z);
  assert.ok(exploded[4].z > exploded[0].z);

  // Exploded span must exceed assembled span significantly
  const assembledSpan = assembled[4].z - assembled[0].z;
  const explodedSpan = exploded[4].z - exploded[0].z;
  assert.ok(explodedSpan > assembledSpan * 4);
});

test('computeLayerOffsets pops out the active layer without mutating neighbors', () => {
  const baseline = computeLayerOffsets(0.5, null);
  const highlighted = computeLayerOffsets(0.5, 2);

  assert.ok(highlighted[2].y > baseline[2].y);
  assert.ok(highlighted[2].z > baseline[2].z);
  assert.ok(highlighted[2].scale > 1);
  assert.equal(highlighted[0].y, baseline[0].y);
  assert.equal(highlighted[4].scale, 1);
});

test('preset lookups return valid configurations', () => {
  const exploded = getViewPreset('exploded');
  assert.equal(exploded.explosion, 1.0);

  const amber = getFinishPreset('amber');
  assert.equal(amber.id, 'amber');
  assert.equal(amber.swatchHex, '#F59E0B');
});
