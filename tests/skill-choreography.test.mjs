import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abilitiesFor, CLASS_TECHNIQUES } from '../src/data/abilities.js';
import { CLASSES, CLASS_BY_ID, starterWeapon } from '../src/data/classes.js';
import { canDualWield, starterOffhand } from '../src/game/equipment.js';
import { HERO_CHANNELS, HERO_CLIPS, sampleActiveSkill, weaponClipId } from '../src/render/heroanim.js';
import { skillMotion } from '../src/render/skills/choreography.js';

function hands(jobClass) {
  const dual = canDualWield(starterWeapon(jobClass), jobClass);
  return { jobClass, weapon: CLASS_BY_ID[jobClass].weapon, dual, offhand: dual ? starterOffhand(jobClass) : null };
}

for (const cls of CLASSES) {
  test(`${cls.id} has distinct active skill motions including its technique and heal`, () => {
    const kit = [...abilitiesFor(cls.style, cls.id), CLASS_TECHNIQUES[cls.id]].filter(a => a.kind !== 'passive');
    assert.equal(kit.length, ['bus_captain', 'delivery_rider', 'grab_driver'].includes(cls.id) ? 5 : 6);
    const info = hands(cls.id);
    const seen = new Set();
    for (const { id } of kit) {
      const keys = skillMotion(cls.id, id);
      assert.ok(keys?.length >= 3, id);
      let previous = 0;
      for (const row of keys) {
        assert.ok(row.every(Number.isFinite), id);
        assert.ok(previous < row[0] && row[0] < 2, id);
        previous = row[0];
      }
      const poses = [.24, .48, .72].map(u => {
        const { ch } = sampleActiveSkill(id, u, info);
        assert.ok(HERO_CHANNELS.every(k => Number.isFinite(ch[k])), id);
        return HERO_CHANNELS.map(k => ch[k]);
      });
      const signature = JSON.stringify(poses);
      assert.ok(!seen.has(signature), id);
      seen.add(signature);
    }
  });
}

test('skill playback preserves both pistol releases and the rifle sight line', () => {
  for (const [cls, skill] of [['pistoler', 'quickdraw'], ['sniper', 'deadshot']]) {
    for (const variant of [0, 1]) {
      const info = { ...hands(cls), variant };
      const { hits } = HERO_CLIPS[weaponClipId(info.weapon, info.dual, variant)];
      assert.equal(hits.length, cls === 'pistoler' ? 2 : 1);
      for (const [i, u] of hits.entries()) {
        const frame = sampleActiveSkill(skill, u, info);
        assert.deepEqual(frame.hits, hits);
        for (const name of ['raise', 'wrist', 'extend']) {
          assert.equal(frame.ch[name + (i === 0 ? 'Main' : 'Off')], 0);
        }
      }
    }
  }
});

test('special rod casts and Arena role changes use their actual contacts', () => {
  for (const [id, clip] of [['flick_cast', 'rod_flick'], ['reel_in', 'rod_reel'], ['prize_catch', 'rod_prize']]) {
    assert.equal(sampleActiveSkill(id, .5, hands('fisher')).id, clip);
  }
  const info = hands('ranger');
  assert.equal(sampleActiveSkill('aimed_shot', .5, info).kind, 'pose');
  assert.ok(sampleActiveSkill('aimed_shot', .5, { ...info, strike: true }).hits.length);
  const guard = sampleActiveSkill('arena_guard', .5, info);
  assert.equal(guard.kind, 'pose');
  assert.ok(!guard.hits?.length);
});
