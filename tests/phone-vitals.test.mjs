import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { phoneHeaderLayout, installPhoneVitals } from '../src/ui/phoneVitals.js';

test('the target card moves under the player when cutouts consume its warning space', () => {
  assert.equal(phoneHeaderLayout(1024), 'wide');
  assert.equal(phoneHeaderLayout(844, 47, 47), 'compact');
  assert.equal(phoneHeaderLayout(812, 47, 47), 'stack');
  assert.equal(phoneHeaderLayout(667), 'stack');
  assert.equal(phoneHeaderLayout(500), '');
  assert.equal(phoneHeaderLayout(853, 44, 12), phoneHeaderLayout(853, 12, 44));
});

test('a desktop or headless HUD requires no touch controls or DOM', () => {
  assert.doesNotThrow(() => installPhoneVitals({}));
  assert.doesNotThrow(() => installPhoneVitals({ _hpBar: {} }));
});
