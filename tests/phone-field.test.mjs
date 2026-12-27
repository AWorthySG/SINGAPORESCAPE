import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hudPreferences, useCompactHud } from '../src/ui/hudEditor.js';
import { thumbPad } from '../src/ui/thumbPad.js';
import { touchFrame, fitTouchLayout } from '../src/ui/touchlayout.js';
import { compactBystander, objectLabelAlpha } from '../src/render/worldlabels.js';

test('automatic phone HUD respects explicit layouts independently by orientation', () => {
  const preset = hudPreferences();
  assert.ok(useCompactHud(preset.portrait.selected, true));
  assert.ok(!useCompactHud(preset.landscape.selected, false));
  for (const selected of ['classic', 'boss', 'adaptive', 'minimal', 'life']) {
    const prefs = hudPreferences({ portrait: { selected }, landscape: { selected: 'compact' } });
    assert.equal(prefs.portrait.selected, selected);
    assert.equal(useCompactHud(prefs.portrait.selected, true), false);
    assert.equal(useCompactHud(prefs.landscape.selected, false), true);
  }
});

test('compact portrait skill pad leaves more space without shrinking any touch target', () => {
  const original = thumbPad('portrait', 695);
  const compact = thumbPad('portrait', 695, true);
  assert.ok(compact.width < original.width && compact.height < original.height);
  const placed = [];
  for (const key of Object.keys(original.slots)) {
    const [x, y, size] = compact.slots[key], r = size / 2;
    assert.equal(size, original.slots[key][2]);
    assert.ok(x >= r && y >= r && x + r <= compact.width && y + r <= compact.height, key);
    for (const b of placed) assert.ok(Math.hypot(x - b.x, y - b.y) >= r + b.r + 3, key + ' and ' + b.key);
    placed.push({ key, x, y, r });
  }
});

test('portrait and landscape protect the controls, top strip and home indicator in both hands', () => {
  for (const leftHanded of [false, true]) for (const [w, h, cutouts] of [
    [393, 695, {}], [320, 568, {}], [393, 852, { top: 47, bottom: 34 }],
    [852, 393, { left: 44, right: 44, bottom: 21 }], [667, 375, {}],
  ]) {
    const portrait = h >= w;
    const frame = touchFrame(portrait ? 'portrait' : 'landscape', w, h, { ...cutouts, leftHanded, compact: true, merchant: true });
    const floor = h - (cutouts.bottom || 0);
    assert.equal(frame.bottom, floor - (portrait ? 70 : 12));
    const moved = fitTouchLayout(frame.defaults, frame);
    const reserved = [...frame.zones];
    for (const key of ['stick', 'quick']) {
      const ctrl = moved[key], r = ctrl.size / 2, x = ctrl.x * w / 100, y = ctrl.y * h / 100;
      assert.ok(ctrl.size >= 44 && y + r <= frame.bottom + .001);
      assert.ok(leftHanded ? x > w / 2 : x < w / 2);
      for (const b of reserved) {
        assert.ok(x + r <= b.left || x - r >= b.right || y + r <= b.top || y - r >= b.bottom,
          key + ' overlaps ' + b.name + ' on ' + w + 'x' + h);
      }
      reserved.push({ name: key, left: x - r, right: x + r, top: y - r, bottom: y + r });
    }
  }
});

test('compact Smart labels preserve the selected enemy and explicit All choice', () => {
  const foe = { attackable: true, champion: true };
  const game = { ui: { phoneField: { active: true, busy: true } }, player: {} };
  assert.equal(compactBystander(game, foe), true);
  assert.equal(compactBystander(game, foe, 'all'), false);
  game.worldSelection = { ref: foe };
  assert.equal(compactBystander(game, foe), false);
  game.worldSelection = null;
  game.player.target = foe;
  assert.equal(compactBystander(game, foe), false);
  game.player.target = null;
  game.ui.phoneField.active = false;
  assert.equal(compactBystander(game, foe), false);
  const tree = { def: { type: 'tree', label: 'Tree' } };
  game.ui.phoneField.active = true;
  assert.equal(objectLabelAlpha(game, tree), 0);
  game.player.action = { obj: tree };
  assert.equal(objectLabelAlpha(game, tree), 1);
});

test('landscape fits twelve separate thumb actions on screens with and without browser bars', () => {
  for (const height of [240, 277, 278, 303, 304, 320, 390, 600]) {
    const oldPad = thumbPad('landscape', height);
    const pad = thumbPad('landscape', height, true);
    assert.ok(pad.width < oldPad.width && pad.height < oldPad.height);
    assert.deepEqual(Object.keys(pad.slots).sort(), Object.keys(oldPad.slots).sort());
    const placed = [];
    for (const [key, [x, y, size]] of Object.entries(pad.slots)) {
      const r = size / 2;
      assert.ok(size >= 44, key);
      assert.ok(x >= r && y >= r && x + r <= pad.width && y + r <= pad.height, key);
      for (const b of placed) assert.ok(Math.hypot(x - b.x, y - b.y) >= r + b.r + 3, key + ' and ' + b.key);
      placed.push({ x, y, r, key });
    }
  }
});

test('landscape uses the safe height for parry placement, combat lift and header width', () => {
  for (const leftHanded of [false, true]) for (const [w, h, cutouts] of [
    [844, 390, { left: 47, right: 47, bottom: 21 }],
    [844, 315, { left: 47, right: 47, bottom: 21 }],
    [740, 292, { left: 38, bottom: 20 }],
    [568, 320, {}], [540, 300, {}], [667, 248, {}], [1024, 600, {}],
  ]) {
    const frame = touchFrame('landscape', w, h, { ...cutouts, compact: true, merchant: true, leftHanded });
    const { header, left, right, pad, bottom, zones, maxLift } = frame;
    const find = name => zones.find(box => box.name === name);
    const field = h - (cutouts.bottom || 0);
    assert.equal(header.low, field < 304);
    assert.equal(header.tiny, field < 278);
    assert.equal(header.split, right - left - header.head - header.rail - 8 < 164);
    assert.ok(header.travel >= 44 && header.menu >= 44 && header.map >= 44);
    assert.equal(find('Map').right - find('Map').left, header.rail);
    const parry = find('Parry'), combat = find('Combat');
    assert.ok(parry.left >= left && parry.right <= right && parry.bottom <= bottom);
    if (header.tiny) {
      assert.ok(leftHanded ? parry.left > combat.right : parry.right < combat.left);
    } else {
      assert.ok(parry.bottom + 4 <= bottom - pad.height - maxLift);
    }
    const fitted = fitTouchLayout(frame.defaults, frame);
    const occupied = [...zones];
    for (const key of ['stick', 'quick']) {
      const ctrl = fitted[key], r = ctrl.size / 2, x = ctrl.x * w / 100, y = ctrl.y * h / 100;
      for (const b of occupied) {
        assert.ok(x + r <= b.left || x - r >= b.right || y + r <= b.top || y - r >= b.bottom,
          key + ' overlaps ' + b.name + ' on ' + w + '×' + h);
      }
      occupied.push({ name: key, left: x - r, right: x + r, top: y - r, bottom: y + r });
    }
  }
});
