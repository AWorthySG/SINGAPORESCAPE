import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { starterWeapon } from '../src/data/classes.js';
import { PROFESSIONS } from '../src/data/professions.js';
import { heldArtPoint, heldMotion, professionSupportPoint } from '../src/render/heldWeapons.js';
import { HERO_CLIPS, sampleHeroClip, weaponClipId } from '../src/render/heroanim.js';
import { professionRigPose } from '../src/render/professionArt.js';

function sampleTool(cls, calm = false) {
  const { weapon } = PROFESSIONS.find(p => p.id === cls);
  const item = starterWeapon(cls), clip = weaponClipId(weapon);
  const [contact] = HERO_CLIPS[clip].hits;
  function pose(u) {
    const anim = sampleHeroClip(clip, u, { jobClass: cls, weapon, calm });
    const hand = heldMotion(item, { jobClass: cls, anim });
    const x = Math.sin(hand.turn) * hand.length, y = Math.cos(hand.turn) * hand.length;
    return { hand, x, y, point: (a, b) => heldArtPoint(item, x, y, hand.angle, a, b) };
  }
  return { pose, item, contact };
}

test('profession cutouts reach full extension at the equipped tool’s contact marker', () => {
  for (const { id } of PROFESSIONS) {
    const { contact } = sampleTool(id);
    const drive = u => professionRigPose(id, {}, 0, u).nearAngle;
    // The Emcee starts with the microphone at the mouth, then lowers
    // the forearm towards the crowd. Other tools lift into the release.
    if (id === 'wedding_emcee') assert.ok(drive(contact) > drive(contact - .05), id);
    else assert.ok(drive(contact) < drive(contact - .05), id);
    assert.ok(drive(contact) < drive(contact + .06), id);
    // A named action can have a different release time.
    assert.equal(professionRigPose(id, {}, 0, .39, false, .39).nearAngle, drive(contact), id);
  }
});

test('the net and selfie stick leave the carry pose, cast and return smoothly', () => {
  for (const cls of ['wildlife_rescuer', 'social_influencer']) {
    const { pose, contact } = sampleTool(cls);
    const start = pose(0), hit = pose(contact), end = pose(1);
    const travel = p => Math.hypot(p.x - start.x, p.y - start.y);
    assert.ok(travel(hit) > 7, cls);
    assert.ok(travel(end) < 1e-8, cls);
    assert.ok(travel(sampleTool(cls, true).pose(contact)) < travel(hit), cls);
  }
});

test('the wheel turns around its hub and both grips stay on the rim', () => {
  const { pose, item, contact } = sampleTool('bus_captain');
  // #1195 winds the wheel back earlier: it is furthest back about .22 before contact.
  const ready = pose(contact - .22), hit = pose(contact);
  assert.ok(hit.hand.angle - ready.hand.angle > 1);
  const [cx, cy] = ready.point(.5, .5);
  const [x, y] = hit.point(.5, .5);
  assert.ok(Math.hypot(cx - x, cy - y) < 1e-8);
  for (const frame of [ready, hit]) {
    assert.equal(frame.hand.support, 1);
    const other = professionSupportPoint(item, frame.x, frame.y, frame.hand);
    const r1 = Math.hypot(frame.x - cx, frame.y - cy), r2 = Math.hypot(other[0] - cx, other[1] - cy);
    assert.ok(Math.abs(r1 - r2) < 1.5);
  }
});

test('hanging loads move past the hand instead of flipping behind it', () => {
  for (const id of ['personal_trainer', 'delivery_rider', 'durian_seller', 'karung_guni']) {
    const { pose, contact } = sampleTool(id);
    const ready = pose(contact - .12), hit = pose(contact);
    assert.ok(hit.point(.5, .76)[0] > ready.point(.5, .76)[0] + 5, id);
    assert.ok(hit.hand.angle < ready.hand.angle, id);
  }
});
