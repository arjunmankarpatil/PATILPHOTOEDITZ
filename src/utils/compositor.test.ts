import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampOpacity,
  computeCompositeFilterCss,
  DEFAULT_ADJUSTMENTS,
  validateDownloadRequest,
} from './compositor';

test('computeCompositeFilterCss formats bounded CSS filter string', () => {
  const css = computeCompositeFilterCss(DEFAULT_ADJUSTMENTS);
  assert.equal(css, 'brightness(104%) contrast(108%) saturate(110%)');

  const clamped = computeCompositeFilterCss({
    exposure: 500,
    contrast: 10,
    glassBlur: 12,
    saturation: -20,
  });
  assert.equal(clamped, 'brightness(180%) contrast(50%) saturate(0%)');
});

test('clampOpacity rounds and clamps between 0 and 100', () => {
  assert.equal(clampOpacity(-10), 0);
  assert.equal(clampOpacity(125), 100);
  assert.equal(clampOpacity(63.6), 64);
});

test('validateDownloadRequest rejects empty or malformed emails and accepts valid inputs', () => {
  assert.equal(validateDownloadRequest('', 'android').valid, false);
  assert.equal(validateDownloadRequest('not-an-email', 'chromeos').valid, false);
  assert.equal(validateDownloadRequest('studio@evopix.in', 'windows').valid, true);
});
