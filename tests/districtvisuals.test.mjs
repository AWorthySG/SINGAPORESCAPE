import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { DISTRICT_VISUALS, districtArtwork } from '../src/data/districtVisuals.js';
import { buildWorld } from '../src/data/world.js';
import { geographicWorld } from '../src/data/worldlayout.js';
import { UI } from '../src/ui/ui.js';
import { drawDangerMark, drawSafeZone } from '../src/render/bossmechfx.js';

test('every mapped district has its own palette and its guide artwork is shipped', () => {
  // The Endless Gate's arena is added at run time (waves.js) as an instance,
  // and has its own palette and landmark too (#1007).
  const names = geographicWorld(buildWorld()).zones.filter((zone) => !zone.instance).map((zone) => zone.name)
    .concat('The Endless Gate');
  assert.deepEqual(Object.keys(DISTRICT_VISUALS).sort(), names.sort());
  const papers = new Set();
  for (const name of names) {
    const { ink, paper, landmark, src, scenery } = districtArtwork(name);
    assert.match(ink, /^#[0-9A-F]{6}$/i);
    assert.ok(landmark && existsSync(new URL(`../${src}`, import.meta.url)), name);
    if (scenery) assert.ok(existsSync(new URL(`../${scenery}`, import.meta.url)), `${name} has its painting`);
    papers.add(paper);
  }
  assert.equal(papers.size, names.length);
  assert.equal(districtArtwork('Unknown place'), null);
});

test('the minimap captions show the area and preserve the Wilderness warning', () => {
  const label = () => {
    const flags = new Map();
    return { flags, classList: { toggle: (k, v) => flags.set(k, v) } };
  };
  const ui = { el: { region: label(), minimapRegion: label() } };
  const show = (name, level) => UI.prototype.setRegion.call(ui, name, level);
  show('Kampong Glam');
  assert.equal(ui.el.region.textContent, 'Kampong Glam');
  assert.equal(ui.el.minimapRegion.textContent, 'Kampong Glam');
  show('The Wilderness', 3);
  assert.equal(ui.el.region.flags.get('wild'), true);
  assert.equal(ui.el.minimapRegion.textContent, 'The Wilderness (Lvl 3)');
  show('An unthemed <instance>');
  assert.equal(ui.el.region.textContent, 'An unthemed <instance>');
  assert.equal(ui.el.minimapRegion.flags.get('wild'), false);
});

test('danger is a triangle while safety is a labelled circle', () => {
  const calls = [];
  const ctx = new Proxy({}, { get: (_, key) => (...args) => calls.push([key, ...args]) });
  drawDangerMark(ctx, 10, 20);
  assert.deepEqual(calls.filter(([op]) => op === 'moveTo' || op === 'lineTo'), [
    ['moveTo', 10, 10], ['lineTo', 20, 27], ['lineTo', 0, 27],
  ]);
  assert.ok(calls.some(([op, text]) => op === 'fillText' && text === '!'));
  calls.length = 0;
  drawSafeZone(ctx, { safe: { cx: 4, cy: 4, r: 1 } }, 0, 0, 100, 32);
  assert.ok(calls.some(([op]) => op === 'arc'));
  assert.ok(calls.some(([op, text]) => op === 'fillText' && text === 'SAFE'));
});
