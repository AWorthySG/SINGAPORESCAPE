import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { drawPlayer } from '../src/render/sprites.js';
import { drawEquippedArms } from '../src/render/appearanceart.js';
import { AWORTHY_EQUIPMENT } from '../src/data/aworthyEquipment.js';
import { equippedWeaponAppearance } from '../src/game/appearance.js';
import { Equipment } from '../src/game/equipment.js';
import { drawHeldCue, drawHeldItem, heldArtPoint, heldImpactPoint, heldMotion, heldReleasePoint, supportPoint } from '../src/render/heldWeapons.js';
import { sampleHeroClip, weaponClipId } from '../src/render/heroanim.js';

const blocked = new Set(), OriginalImage = globalThis.Image;
globalThis.Image = class {
  get complete() { return !blocked.has(this.src); }
  naturalWidth = 160;
  naturalHeight = 160;
};
after(() => {
  if (OriginalImage === undefined) delete globalThis.Image;
  else globalThis.Image = OriginalImage;
});

function actor(opts, reflect = []) {
  const draws = [], stack = [];
  const noop = () => {};
  const ctx = new Proxy({
    globalAlpha: 1, x: 0, y: 0, angle: 0, facing: 1,
    save() { stack.push([this.globalAlpha, this.x, this.y, this.angle, this.facing]); },
    restore() { [this.globalAlpha, this.x, this.y, this.angle, this.facing] = stack.pop(); },
    translate(x, y) { this.x += x; this.y += y; },
    rotate(a) { this.angle += a; },
    scale(x) { this.facing *= x; },
    ellipse(x, y, rx, ry) {
      if (rx === 3.25 && ry === 2.85) draws.push({ src: 'mitten' });
    },
    fill() {
      if (this.fillStyle === '#fff8dc' || this.fillStyle === '#e5fff9') reflect.push(this.globalAlpha);
    },
    drawImage(img) { draws.push({ src: img.src, x: this.x, y: this.y, angle: this.angle, facing: this.facing }); },
  }, { get: (target, key) => (key in target ? target[key] : noop) });
  drawPlayer(ctx, 50, 60, { calm: true, facing: { dx: 1, dy: 0 }, ...opts });
  assert.equal(stack.length, 0, 'the next sprite gets an untouched context');
  return draws;
}

test('every A-Worthy weapon has a highlight tied to its painted grip', () => {
  const reflections = [];
  const ctx = {
    globalAlpha: 1, save() {}, restore() { this.globalAlpha = 1; }, translate() {}, scale() {}, rotate() {}, drawImage() {},
    // Count filled shapes only. The Farwatch rifle also strokes a painted
    // lens (#1192), and those lines are not the highlight.
    beginPath() { this.start = null; }, lineTo() {}, closePath() {}, stroke() { this.start = null; },
    moveTo(x, y) { this.start ??= [x, y]; },
    fill() { if (this.start) reflections.push(this.start); this.start = null; },
  };
  for (const { id, group } of AWORTHY_EQUIPMENT) {
    if (group !== 'weapon') continue;
    reflections.length = 0;
    assert.ok(drawHeldItem(ctx, id, 0, 0, 0, { finish: { time: 420, still: false } }));
    assert.equal(reflections.length, 1, id);
    assert.ok(reflections[0].every(Number.isFinite), id);
  }
  reflections.length = 0;
  assert.ok(drawHeldItem(ctx, 'eternal_crossbow', 0, 0, 0, { finish: { time: 420, still: false } }));
  assert.deepEqual(reflections, []);
});

test('the lattice fans and Rhu rod turn at the grips in the new paintings', () => {
  for (const id of ['peranakan_lattice_fan', 'fieldwork_peranakan_lattice_fan_kit']) {
    assert.deepEqual(heldArtPoint(id, 14, 18, .5, .5, .65), [14, 18]);
  }
  assert.deepEqual(heldArtPoint('rhu_surf_rod', 14, 18, .5, .175, .8), [14, 18]);
});

test('Rhu and Tarnline rods use their own paintings at rest and through a cast', () => {
  const draws = [], stack = [], noop = () => {};
  const ctx = {
    filter: 'none',
    save() { stack.push(this.filter); }, restore() { this.filter = stack.pop(); },
    translate: noop, scale: noop, rotate: noop, transform: noop, beginPath: noop,
    rect: noop, clip: noop, moveTo: noop, lineTo: noop, closePath: noop,
    drawImage(img) { draws.push([img.src, this.filter]); },
  };
  for (const id of ['rhu_surf_rod', 'tarnline_casting_rod']) {
    const expected = [`assets/icons/item-${id}.webp`, 'none'];
    draws.length = 0;
    assert.ok(drawHeldItem(ctx, id, 0, 0));
    assert.deepEqual(draws, [expected]);
    assert.equal(ctx.filter, 'none');

    draws.length = 0;
    const anim = { kind: 'combat', ch: { bend: .4 } };
    assert.ok(drawHeldItem(ctx, id, 0, 0, 0, { anim }));
    assert.deepEqual(draws, [expected, expected], 'both clipped shaft pieces keep the same colours');
    assert.equal(ctx.filter, 'none');
    assert.equal(stack.length, 0);
  }
});

test('the held crossbow glints at release and keeps a steady highlight in quiet modes', () => {
  const opts = { jobClass: 'archer', hasWeapon: true, weaponType: 'ranged',
    weaponId: 'aworthy_crossbow', offhandWeaponId: null, calm: false };
  const paint = (u, time, still) => {
    const reflect = [];
    const anim = sampleHeroClip('crossbow', u, { kind: 'combat', jobClass: 'archer', weapon: 'crossbow' });
    actor({ ...opts, anim, finish: { time, still } }, reflect);
    return Math.max(...reflect);
  };
  const [release] = sampleHeroClip('crossbow', 0, { kind: 'combat', weapon: 'crossbow' }).hits;
  assert.ok(paint(release, 1100, false) > paint(0, 1100, false));
  assert.equal(paint(release, 425, true), paint(0, 1100, true));
  assert.ok(paint(release, 425, true) > 0);
});

test('bow tension and loaded bolts follow the equipped art and clear on the actual shot beat', () => {
  for (const [id, clip] of [['aworthy_longbow', 'bow'], ['oak_shortbow', 'bow_quick'], ['aworthy_crossbow', 'crossbow']]) {
    const sample = (u, calm = false) => heldMotion(id, { anim: sampleHeroClip(clip, u), calm });
    const [release] = sampleHeroClip(clip, 0).hits;
    const aim = sample(release - .02), loose = sample(release), follow = sample(release + .035);
    assert.ok(aim.loaded > .4, `${id} loads as the arm aims`);
    assert.equal(loose.loaded, 0);
    assert.equal(follow.loaded, 0);
    const [x, y] = supportPoint(id, 0, 0, aim);
    assert.ok(Number.isFinite(x) && Number.isFinite(y), `${id} braces against its own art`);
    if (clip === 'crossbow') {
      const rotations = [];
      const noop = () => {};
      const ctx = { globalAlpha: 1, rotate(angle) { rotations.push(angle); }, translate: noop,
        save: noop, restore: noop, beginPath: noop, moveTo: noop, lineTo: noop, closePath: noop, fill: noop, stroke: noop };
      drawHeldCue(ctx, id, 0, 0, aim);
      drawHeldCue(ctx, id, 0, 0, { ...aim, angle: aim.angle + .3 });
      drawHeldCue(ctx, id, 0, 0, loose);
      assert.equal(rotations.length, 2, 'the bolt is already gone at release');
      assert.ok(Math.abs(rotations[1] - rotations[0] - .3) < 1e-12, 'the bolt rotates with the stock');
    } else {
      assert.ok(aim.string && aim.draw > 0);
      assert.equal(loose.draw, 0);
      assert.ok(follow.twang > 0);
      assert.equal(sample(release + .035, true).twang, 0);
    }
  }
});

test('the longbow plants before the pull and holds its painted arrowhead on the release point', () => {
  const [release] = sampleHeroClip('bow', 0).hits;
  for (const id of ['starmetal_longbow', 'aworthy_longbow', 'supertree_canopy_longbow']) {
    const at = (u) => {
      const motion = heldMotion(id, { anim: sampleHeroClip('bow', u) });
      const x = Math.sin(motion.turn) * motion.length, y = Math.cos(motion.turn) * motion.length;
      return { motion, x, y, back: supportPoint(id, x, y, motion)[0] };
    };
    const lift = at(.24), hold = at(.42), loose = at(release);
    assert.ok(lift.motion.raised > .95 && lift.motion.draw < .3 && lift.motion.loaded > .95);
    assert.ok(Math.abs(hold.x - lift.x) < 1 && lift.back - hold.back > 9, id);
    assert.deepEqual(hold, at(release - .01));
    let origin, angle, tip;
    const ctx = new Proxy({
      globalAlpha: 1,
      translate(x, y) { origin = [x, y]; },
      rotate(a) { angle = a; },
      moveTo(x, y) {
        if (origin && x > 0 && !tip) tip = [origin[0] + x * Math.cos(angle) - y * Math.sin(angle),
          origin[1] + x * Math.sin(angle) + y * Math.cos(angle)];
      },
    }, { get: (target, key) => target[key] ?? (() => {}) });
    drawHeldCue(ctx, id, hold.x, hold.y, hold.motion);
    const [x, y] = heldReleasePoint(id, loose.x, loose.y, loose.motion);
    assert.ok(tip && Math.hypot(tip[0] - x, tip[1] - y) < 1e-6, id);
  }
});

test('the drawing hand follows through as the bowstring releases', () => {
  for (const [id, clip] of [['shortbow', 'bow_quick'], ['starmetal_longbow', 'bow'], ['aworthy_longbow', 'bow']]) {
    const [release] = sampleHeroClip(clip, 0).hits;
    const motion = (u) => heldMotion(id, { anim: sampleHeroClip(clip, u) });
    const hand = (u) => supportPoint(id, 0, 0, motion(u));
    const before = hand(release - .001), onRelease = hand(release), follow = hand(release + .06);
    assert.ok(Math.hypot(onRelease[0] - before[0], onRelease[1] - before[1]) < .1, `${id} hand stays at the cheek`);
    assert.equal(motion(release).draw, 0, `${id} string springs away on release`);
    assert.ok(follow[0] < onRelease[0] - 3, `${id} pulling hand follows backward`);
    assert.deepEqual(hand(1), hand(0), `${id} returns to the original guard`);
  }
});

test('crossbows cock at the stock before the second hand braces to shoot', () => {
  for (const id of ['bronze_crossbow', 'aworthy_crossbow']) {
    const motion = (u) => heldMotion(id, { anim: sampleHeroClip('crossbow', u) });
    const loading = motion(.22), aim = motion(.41);
    const [lx, ly] = supportPoint(id, 0, 0, loading), [fx, fy] = supportPoint(id, 0, 0, { ...loading, cock: 0 });
    assert.ok(Math.hypot(lx, ly) < Math.hypot(fx, fy) - 3, `${id} support hand draws back to the stock`);
    assert.ok(loading.angle > aim.angle + .2, `${id} dips below the aim to cock`);
    assert.equal(loading.loaded, 0);
    assert.ok(aim.loaded > .9);
    assert.equal(motion(.6).loaded, 0);
  }
});

test('wand and orb casters gather and counterbalance with their free hand', () => {
  for (const [weapon, clip] of [['wand', 'flick'], ['orb', 'orb']]) {
    const pose = (u) => sampleHeroClip(clip, u, { weapon });
    const [release] = pose(0).hits;
    const hand = (u) => heldMotion(null, { anim: pose(u) }, 'off');
    const guard = hand(0);
    // The charge peaks at a different point since the shorter wind-up
    // (#1195). Take the free hand's furthest gather before the release.
    const gather = Math.max(...Array.from({ length: 40 }, (_, i) => hand(release * i / 40).turn));
    assert.ok(gather > guard.turn + 1, `${weapon} free hand comes in for the charge`);
    assert.ok(hand(release).turn < guard.turn - .2, `${weapon} free hand counterbalances the release`);
    assert.equal(hand(release + .1).raised, 0, 'the hand does not gather again as the charge fades');
    assert.deepEqual(hand(1), guard);
  }
});

test('heavy weapons carry through the blow without adding motion in quiet modes', () => {
  const anim = { ch: { sword: .8, whip: .26 } };
  const motion = (id, calm) => heldMotion(id, { anim, calm });
  const heavy = 'bronze_warhammer', light = 'bronze_dagger';
  assert.ok(motion(heavy).angle > motion(light).angle);
  assert.equal(motion(heavy, true).angle, motion(light, true).angle);
});

test('different sword paintings pivot at their own handles, including point-down art', () => {
  const grip = [12, -19];
  for (const [id, handle, tip] of [
    ['bronze_sword', [.26, .68], [.81, .26]],
    ['merlion_blade', [.20, .73], [.91, .16]],
    ['dragon_sword', [.19, .73], [.92, .18]],
    ['sig_molten_golem', [.74, .21], [.14, .9]],
    ['sunstone_sword', [.706, .262], [.09, .95]],
    ['tempest_sword', [.706, .237], [.09, .95]],
    ['verdant_sword', [.719, .25], [.09, .95]],
    ['eclipse_sword', [.713, .238], [.09, .95]],
    ['aurora_sword', [.713, .244], [.09, .95]],
    ['fieldwork_aurora_sword_kit', [.713, .244], [.09, .95]],
    ['aworthy_sword', [.71, .22], [.12, .95]],
    ['eternal_parang', [.28, .75], [.9, .1]],
    ['sunstone_parang', [.224, .73], [.906, .094]],
    ['tempest_parang', [.226, .69], [.887, .069]],
    ['verdant_parang', [.23, .718], [.893, .062]],
    ['eclipse_parang', [.224, .704], [.896, .1]],
    ['aurora_parang', [.228, .71], [.9, .065]],
  ]) {
    for (const facing of [1, -1]) {
      const [x, y] = heldArtPoint(id, ...grip, 0, ...handle, facing);
      assert.ok(Math.hypot(x - grip[0], y - grip[1]) < .7, `${id} sits in the palm`);
      const [edgeX, edgeY] = heldArtPoint(id, ...grip, 0, ...tip, facing);
      assert.ok(facing * (edgeX - grip[0]) > 10 && edgeY < grip[1] - 7, `${id} points out and up`);
    }
  }
});

test('Gladiator grips stay on the hilt and contact follows the blade through a sweep', () => {
  const info = { jobClass: 'gladiator', weapon: '2h_sword', ability: 'champions_wrath' };
  for (const [id, grip, rear, tip] of [
    ['bronze_2h_sword', [.33, .67], [.22, .80], [.86, .11]],
    ['starmetal_2h_sword', [.37, .69], [.27, .83], [.78, .08]],
    ['sunstone_2h_sword', [.70, .24], [.81, .10], [.10, .95]],
    ['fieldwork_sunstone_2h_sword_kit', [.70, .24], [.81, .10], [.10, .95]],
    ['verdant_2h_sword', [.73, .23], [.85, .10], [.06, .95]],
    ['tempest_2h_sword', [.70, .23], [.80, .10], [.11, .96]],
    ['eclipse_2h_sword', [.71, .22], [.81, .10], [.12, .95]],
    ['aurora_2h_sword', [.70, .23], [.81, .10], [.09, .96]],
    ['aworthy_2h_sword', [.68, .23], [.78, .09], [.17, .95]],
    ['sig_bandit_kingpin', [.68, .27], [.77, .15], [.20, .91]],
  ]) {
    for (const u of [null, .24, .53, .78, 1]) {
      const anim = u === null ? undefined : sampleHeroClip('sweep', u, info);
      const motion = heldMotion(id, { anim });
      const point = (uv) => heldArtPoint(id, 0, 0, motion.angle, ...uv);
      const [x, y] = supportPoint(id, 0, 0, motion);
      const [rx, ry] = point(rear);
      assert.ok(Math.hypot(...point(grip)) < .7, id + ' grips behind the guard');
      assert.ok(Math.hypot(rx - x, ry - y) < 1, id + ' braces the lower handle');
      const [tx, ty] = point(tip);
      const [cx, cy] = heldImpactPoint(id, 0, 0, motion.angle, 1);
      assert.ok(tx * x + ty * y < 0, id + ' strikes away from the supporting hand');
      assert.ok(Math.hypot(tx - cx, ty - cy) < 6, id + ' hits near the tip');
    }
  }
});

test('bows and launchers release their ammo before easing through recoil', () => {
  for (const [id, clip] of [['starmetal_longbow', 'bow'], ['bronze_crossbow', 'crossbow'],
    ['bronze_rifle', 'rifle'], ['bronze_pistol', 'pistol_one']]) {
    const [release] = sampleHeroClip(clip, 0).hits;
    const pose = (u) => {
      const anim = sampleHeroClip(clip, u);
      const { length, turn, angle, loaded } = heldMotion(id, { anim });
      return { x: anim.ch.bx + Math.sin(turn) * length, y: anim.ch.by + Math.cos(turn) * length, angle, loaded };
    };
    // Guns paint a flash rather than loaded ammo, and since #1190 every kick
    // peaks within a few frames, so smoothness is checked over a short step.
    const gun = clip === 'rifle' || clip === 'pistol_one';
    const mark = pose(release), next = pose(release + 0.005);
    if (gun) assert.ok(!pose(release - 0.01).loaded && !mark.loaded, id);
    else {
      assert.ok(pose(release - 0.01).loaded > 0.9, id);
      assert.equal(mark.loaded, 0, id);
    }
    const travel = Math.hypot(next.x - mark.x, next.y - mark.y);
    assert.ok(travel > 0 && travel < 1, `${id} moves into recoil without jumping`);
    assert.ok(Math.abs(next.angle - mark.angle) < 0.06, `${id} turns smoothly on the release`);
  }
});

const icon = (id) => `assets/icons/item-${id}.webp`;
const items = (draws) => draws.filter((d) => d.src?.startsWith('assets/icons/item-'));
const filenames = (draws) => draws.map((d) => d.src);

test('the mascot Swordsman has a continuous arm from the shoulder plate to the moving grip', () => {
  for (const [weapon, weaponId, clip] of [['sword', 'bronze_sword', 'slash'], ['parang', 'eternal_parang', 'chop']]) {
    for (const u of [null, .12, .48, .8]) {
      const anim = u === null ? undefined : sampleHeroClip(clip, u, { kind: 'combat', jobClass: 'swordsman', weapon });
      const opts = { mascot: true, jobClass: 'swordsman', weaponId, anim, gait: { phase: .25, move: 1 } };
      const sx = 12.75, sy = -19;
      const { turn, length } = heldMotion(weaponId, opts);
      const grip = [sx + Math.sin(turn) * length, sy + Math.cos(turn) * length];
      const events = [];
      let start;
      const ctx = new Proxy({
        globalAlpha: 1,
        moveTo(x, y) { start = [x, y]; },
        // Since #1195 the sleeve bends at an elbow and ends in a short
        // straight forearm, so it may reach the grip with lineTo.
        quadraticCurveTo(cx, cy, x, y) { this.lineTo(x, y); },
        lineTo(x, y) {
          if (x === grip[0] && y === grip[1] && Math.hypot(start[0] - sx, start[1] - sy) <= 4) events.push('sleeve');
        },
        drawImage(img) { if (img.src === icon(weaponId)) events.push('item'); },
        ellipse(x, y) { if (x === grip[0] && y === grip[1]) events.push('mitten'); },
      }, { get: (target, key) => target[key] ?? (() => {}) });
      drawEquippedArms(ctx, opts, sx, sy, -sx, sy);
      assert.deepEqual(events, ['sleeve', 'item', 'mitten'], `${weapon} at ${u ?? 'rest'}`);
    }
  }
});

test('armour and accessories leave original front and rear class paintings unchanged', () => {
  const set = { head: 'aworthy_full_helm', body: 'aworthy_platebody', legs: 'aworthy_platelegs', feet: 'aworthy_boots',
    hands: 'aworthy_gauntlets', cape: 'aworthy_cape', amulet: 'aworthy_amulet', ring: 'aworthy_ring' };
  for (const [jobClass, weaponId, weaponType] of [
    ['swordsman', 'aworthy_sword', 'melee'], ['archer', 'aworthy_crossbow', 'ranged'], ['ninja', 'aworthy_chakram', 'ranged'],
  ]) {
    for (const facing of [{ dx: 1, dy: 0 }, { dx: 0, dy: -1 }]) {
      const equipment = new Equipment();
      equipment.set('weapon', weaponId);
      const render = () => actor({ jobClass, facing, weaponType, ...equippedWeaponAppearance(equipment) });
      const original = render();
      assert.ok(original.some(({ src }) => src?.startsWith('assets/creatures/hero/') && src.includes(jobClass)), jobClass);
      assert.deepEqual(filenames(items(original)), [icon(weaponId)]);

      for (const [slot, id] of Object.entries(set)) equipment.set(slot, id);
      assert.deepEqual(render(), original, `${jobClass} keeps its own painted face, clothes and boots`);
    }
  }
});

test('equipping, swapping and clearing a shield updates the exact front and rear shield art', () => {
  const equipment = new Equipment();
  equipment.set('weapon', 'bronze_sword');
  const poses = [{ dx: 1, dy: 0 }, { dx: 0, dy: -1 }];
  const render = (facing) => actor({ jobClass: 'swordsman', weaponType: 'melee', facing, ...equippedWeaponAppearance(equipment) });

  equipment.set('shield', 'wooden_shield');
  const versions = poses.map((facing, index) => {
    const draws = render(facing);
    const body = `assets/creatures/hero/mascot/swordsman${index ? '-back' : ''}.webp`;
    assert.ok(filenames(draws).includes(body));
    assert.deepEqual(filenames(items(draws)).sort(), [icon('bronze_sword'), icon('wooden_shield')]);
    return draws.find(({ src }) => src === icon('wooden_shield'));
  });
  assert.notDeepEqual(versions[0], versions[1], 'the shield changes posture as the hero turns');

  equipment.set('shield', 'fieldwork_aworthy_kiteshield_kit');
  for (const facing of poses) assert.deepEqual(filenames(items(render(facing))).sort(),
    [icon('bronze_sword'), icon('fieldwork_aworthy_kiteshield_kit')]);

  equipment.clearSlot('shield');
  for (const facing of poses) assert.deepEqual(filenames(items(render(facing))), [icon('bronze_sword')]);
});

test('an equipped shield moves with the walk and swing and lifts when guarding', () => {
  const equipment = new Equipment();
  equipment.set('weapon', 'bronze_sword');
  equipment.set('shield', 'bronze_kiteshield');
  const opts = { jobClass: 'swordsman', weaponType: 'melee', ...equippedWeaponAppearance(equipment) };
  const shield = (pose) => {
    const draws = actor({ ...opts, ...pose });
    const worn = draws.find(({ src }) => src === icon('bronze_kiteshield'));
    assert.ok(worn, 'the shield stays visible through each pose');
    return worn;
  };
  const rest = shield({ shieldGuard: 0 });
  assert.ok(shield({ shieldGuard: 1 }).y < rest.y, 'guard lifts the shield toward the chest');
  const stride = (phase) => shield({ calm: false, gait: { phase, move: 1, run: false, turn: 0 } });
  assert.notDeepEqual(stride(0.25), stride(1.25), 'the shield follows the steps');
  const attack = (u) => shield({ anim: sampleHeroClip('slash', u, { kind: 'combat', jobClass: 'swordsman', weapon: 'sword' }) });
  assert.notDeepEqual(attack(0.37), attack(0.47), 'the off-hand shield moves through the swing');
});

test('an off-hand weapon or a two-handed grip takes precedence over a shield', () => {
  const shieldId = 'bronze_kiteshield';
  const equipment = new Equipment();
  equipment.set('weapon', 'bronze_dagger');
  equipment.set('shield', 'steel_dagger');
  const pair = equippedWeaponAppearance(equipment);
  assert.equal(pair.offhandWeaponId, 'steel_dagger');
  assert.ok(!pair.shieldId);
  assert.deepEqual(filenames(items(actor({ jobClass: 'rogue', weaponType: 'melee', ...pair, shieldId }))),
    [icon('steel_dagger'), icon('bronze_dagger')]);
  const crossbow = actor({ jobClass: 'archer', weaponType: 'ranged', weaponId: 'bronze_crossbow', offhandWeaponId: null, shieldId });
  assert.deepEqual(filenames(items(crossbow)), [icon('bronze_crossbow')]);
});

test('equipping a quiver or vambraces does not change an Archer’s crossbow release artwork', () => {
  const equipment = new Equipment();
  equipment.set('weapon', 'aworthy_crossbow');
  const release = sampleHeroClip('crossbow', 0.60, { kind: 'combat', jobClass: 'archer', weapon: 'crossbow' });
  const render = () => actor({ jobClass: 'archer', weaponType: 'ranged', anim: release, ...equippedWeaponAppearance(equipment) });
  const original = render();
  equipment.set('shield', 'aworthy_quiver');
  equipment.set('hands', 'aworthy_hide_vambraces');
  assert.deepEqual(render(), original);
  assert.deepEqual(filenames(items(original)), [icon('aworthy_crossbow')]);
});

test('an Archer paints the equipped crossbow through aim and recoil, then the exact bow after a swap', () => {
  const gear = { jobClass: 'archer', hasWeapon: true, weaponType: 'ranged', weaponId: 'bronze_crossbow', offhandWeaponId: null };
  const frames = [0, 0.41, 0.65, 0.9].map((u) => {
    const anim = sampleHeroClip('crossbow', u, { kind: 'combat', jobClass: 'archer', weapon: 'crossbow' });
    const painted = actor({ ...gear, anim, appearance: { weapon: 'oak_shortbow' } });
    assert.deepEqual(filenames(items(painted)), [icon('bronze_crossbow')]);
    const stock = painted.findIndex(({ src }) => src === icon('bronze_crossbow'));
    assert.ok(painted.slice(0, stock).some(({ src }) => src === 'assets/creatures/hero/mascot/archer.webp'));
    assert.equal(painted.slice(stock + 1).filter(({ src }) => src === 'mitten').length, 2, 'both mittens grip the stock');
    assert.ok(painted.every(({ src }) => !src?.includes('/hero/rig/') && !src?.includes('/hero/anim/')));
    return items(painted)[0];
  });
  assert.ok(frames[1].x > frames[0].x, 'the stock extends to aim');
  assert.notEqual(frames[2].angle, frames[1].angle, 'it recoils at the release');
  const bow = actor({ ...gear, weaponId: 'shortbow', appearance: { weapon: 'oak_shortbow' } });
  assert.deepEqual(filenames(items(bow)), [icon('shortbow')], 'an old same-type skin cannot hide a weapon swap');
});

test('Starmetal, Eternal and A-Worthy longbows draw their own item art at rest and on release', () => {
  const jobClass = 'ranger';
  for (const weaponId of ['starmetal_longbow', 'eternal_longbow', 'aworthy_longbow']) {
    const opts = { jobClass, weaponId, offhandWeaponId: null, weaponType: 'ranged',
      appearance: { weapon: 'starmetal_longbow' } };
    const anim = sampleHeroClip(weaponClipId('longbow'), 0.68, { kind: 'combat', jobClass, weapon: 'longbow' });
    for (const facing of [{ dx: 1, dy: 0 }, { dx: 0, dy: -1 }]) {
      assert.deepEqual(filenames(items(actor({ ...opts, facing }))), [icon(weaponId)]);
      assert.deepEqual(filenames(items(actor({ ...opts, facing, anim }))), [icon(weaponId)]);
    }
  }
});

test('dual gear uses both equipped IDs and unarmed players put weapons away', () => {
  const opts = { jobClass: 'rogue', hasWeapon: true, weaponType: 'melee', weaponId: 'bronze_dagger', offhandWeaponId: 'steel_dagger', dualWield: true };
  for (const u of [0, 0.38, 0.68]) {
    const anim = sampleHeroClip('stab_dual', u, { kind: 'combat', jobClass: 'rogue', weapon: 'dagger', offhand: 'steel_dagger' });
    const pair = actor({ ...opts, anim });
    const blades = items(pair);
    assert.deepEqual(filenames(blades), [icon('steel_dagger'), icon('bronze_dagger')]);
    assert.ok(blades[0].x < blades[1].x, 'each dagger sits in its own hand');
  }
  const bare = actor({ ...opts, weaponId: null, offhandWeaponId: null, hasWeapon: false, appearance: { weapon: 'steel_dagger' } });
  assert.deepEqual(items(bare), []);
  assert.ok(bare.every((d) => !/rogue-(?:sword|strike|back)\.webp/.test(d.src)));
  const claws = actor({ jobClass: 'brawler', hasWeapon: true, weaponId: 'bronze_claws', offhandWeaponId: null, weaponType: 'melee' });
  assert.deepEqual(filenames(items(claws)), [icon('bronze_claws'), icon('bronze_claws')]);
});

test('the off pistol turns separately to face the foe for its own shot', () => {
  const gear = { jobClass: 'pistoler', hasWeapon: true, weaponType: 'ranged',
    weaponId: 'bronze_pistol', offhandWeaponId: 'iron_pistol', dualWield: true };
  for (const [u, sign] of [[0, -1], [0.32, -1], [0.635, 1], [1, -1]]) {
    const anim = sampleHeroClip('pistols', u, { kind: 'combat', jobClass: 'pistoler', weapon: 'pistol' });
    const painted = items(actor({ ...gear, anim }));
    assert.deepEqual(filenames(painted), [icon('iron_pistol'), icon('bronze_pistol')]);
    assert.equal(Math.sign(painted[0].facing), sign, `far pistol at ${u}`);
  }
});

function pairedGrip(id, clip, hand, u, mode = {}) {
  const anim = sampleHeroClip(clip, u, mode);
  const motion = heldMotion(id, { anim }, hand);
  const shoulder = hand === 'off' ? -12.75 : 12.75;
  return { ...motion, x: shoulder + Math.sin(motion.turn) * motion.length, y: Math.cos(motion.turn) * motion.length };
}

test('each bullet is released at its own painted flash, including a mirrored off-hand lead', () => {
  for (const clip of ['pistols', 'pistols_b']) {
    for (const [i, hand] of ['main', 'off'].entries()) {
      const u = sampleHeroClip(clip, 0).hits[i];
      const anim = sampleHeroClip(clip, u, { weapon: 'pistol', jobClass: 'pistoler' });
      anim.attackSerial = 7;
      const shotHands = { main: {}, off: {} };
      shotHands[hand].want = 7;
      const matrix = { a: -2, b: .25, c: .25, d: 2, e: 140, f: 60 };
      const flashes = [];
      let tip;
      const ctx = new Proxy({
        globalAlpha: 1, getTransform: () => matrix,
        translate(x, y) { tip = [140 - 2 * x + .25 * y, 60 + .25 * x + 2 * y]; },
        fill() { if (this.fillStyle === '#ffad4f') flashes.push(tip); },
      }, { get: (target, key) => target[key] ?? (() => {}) });
      drawEquippedArms(ctx, { anim, mascot: true, jobClass: 'pistoler', shotHands,
        weaponId: 'iron_pistol', offhandWeaponId: 'aworthy_pistol' }, 12, -3, -12, -3);
      assert.equal(shotHands[hand].serial, 7);
      assert.equal(shotHands[i ? 'main' : 'off'].serial, undefined);
      assert.equal(flashes.length, 1);
      assert.ok(Math.hypot(flashes[0][0] - shotHands[hand].x, flashes[0][1] - shotHands[hand].y) < 1e-8);
    }
  }
});

test('each Pistoler hand settles forward before its own flash on either rhythm', () => {
  for (const clip of ['pistols', 'pistols_b']) {
    const hits = sampleHeroClip(clip, 0).hits;
    for (const [i, hand] of ['main', 'off'].entries()) {
      const id = i ? 'aworthy_pistol' : 'iron_pistol';
      const held = pairedGrip(id, clip, hand, hits[i] - .075);
      const fired = pairedGrip(id, clip, hand, hits[i]);
      assert.equal(held.facing ?? 1, 1);
      assert.ok(held.angle > 0 && held.angle < .1 && held.recoil === 0);
      assert.ok(held.x > (i ? 8 : 28), hand);
      assert.ok(Math.hypot(held.x - fired.x, held.y - fired.y, held.angle - fired.angle) < .01, clip);
    }
  }
});

test('either pistol can lead, with a clear release, individual kick and return to guard', () => {
  for (const clip of ['pistols', 'pistols_b']) {
    const hits = sampleHeroClip(clip, 0).hits;
    for (const [i, hand] of ['main', 'off'].entries()) {
      const at = (u, mode) => pairedGrip('bronze_pistol', clip, hand, u, mode);
      // The kick peaks .054 after the flash (gunKick, #1190).
      const t = hits[i], kick = t + .054;
      const fullKick = at(t).x - at(kick).x;
      for (const mode of [{}, { calm: true }, { low: true }]) {
        const release = at(t, mode), follow = at(kick, mode);
        assert.ok(release.raised > .99 && release.recoil < .01, clip);
        assert.ok(follow.recoil > .99 && follow.x < release.x && follow.angle < release.angle, hand);
        assert.equal(at(hits[1 - i] + .06, mode).recoil, 0);
        if (mode.calm || mode.low) assert.ok(release.x - follow.x < fullKick * .6);
        assert.deepEqual(at(1, mode), at(0, mode));
        if (hand === 'off') {
          const near = pairedGrip('iron_pistol', clip, 'main', t, mode);
          // Reduced motion lowers the near arm a little less (7.8 against 9.25).
          assert.ok(release.x > 0 && near.y - release.y > 7.5, 'the near item drops clear of the far release');
        }
      }
    }
  }
});

test('the far item turns over at the wrist without jumping its tip across the sprite', () => {
  // Pistols turn edge-on as they change sides (#1190); blades stay wider.
  for (const [id, clip, tip, narrowest] of [
    ['iron_pistol', 'pistols', [.89, .31], .1],
    ['fieldwork_aworthy_pistol_kit', 'pistols_b', [.92, .19], .1],
    ['bronze_dagger', 'stab_dual', [.85, .15], .45],
    ['bronze_scimitar', 'scim_dual_b', [.87, .15], .45],
  ]) {
    let previous, turns = 0;
    for (let frame = 0; frame <= 400; frame++) {
      const grip = pairedGrip(id, clip, 'off', frame / 400);
      const [x, y] = heldArtPoint(id, grip.x, grip.y, grip.angle, ...tip, grip.facing);
      assert.ok(Math.abs(grip.facing) >= narrowest - 1e-9, id);
      if (previous && previous.facing * grip.facing < 0) {
        assert.ok(Math.hypot(x - previous.x, y - previous.y) < 2.5, id);
        turns++;
      }
      previous = { x, y, facing: grip.facing };
    }
    assert.equal(turns, 2, id);
  }
});

test('the far pistol swings with the stride and settles when motion is reduced', () => {
  const walk = (phase, calm) => heldMotion('iron_pistol', { gait: { phase, move: 1 }, calm }, 'off');
  assert.notEqual(walk(.5).turn, walk(1.5).turn);
  assert.deepEqual(walk(.5, true), walk(1.5, true));
});

test('a thrown item leaves the hand after its release and returns for the next throw', () => {
  const gear = { jobClass: 'ninja', hasWeapon: true, weaponType: 'ranged', weaponId: 'bronze_chakram', offhandWeaponId: null };
  for (const [u, visible] of [[0.2, true], [0.75, false], [0.96, true]]) {
    const anim = sampleHeroClip('throw_wide', u, { kind: 'combat', jobClass: 'ninja', weapon: 'chakram' });
    assert.deepEqual(filenames(items(actor({ ...gear, anim }))), visible ? [icon('bronze_chakram')] : []);
  }
});

test('the equipped censer swings on its chain in either caster class and an orb stays in hand', () => {
  for (const jobClass of ['priest', 'zealot']) {
    const gear = { jobClass, hasWeapon: true, weaponType: 'magic', weaponId: 'iron_censer', offhandWeaponId: null };
    const wind = sampleHeroClip('censer', 0.32, { kind: 'combat', weapon: 'censer', jobClass });
    const cast = sampleHeroClip('censer', 0.55, { kind: 'combat', weapon: 'censer', jobClass });
    const [atWind] = items(actor({ ...gear, anim: wind }));
    const [atRelease] = items(actor({ ...gear, anim: cast }));
    assert.equal(atWind.src, icon('iron_censer'));
    assert.equal(atRelease.src, atWind.src);
    assert.ok(atRelease.angle < atWind.angle - 1, 'the chain swings out on the release');
    const orb = sampleHeroClip('orb', 0.55, { kind: 'combat', weapon: 'orb', jobClass });
    assert.deepEqual(filenames(items(actor({ ...gear, anim: orb, weaponId: 'bronze_orb' }))), [icon('bronze_orb')]);
  }
});

test('Sniper’s side, rear and loading fallback draw the exact equipped rifle or crossbow', () => {
  const frontBody = 'assets/creatures/hero/mascot/sniper.webp';
  const rearBody = 'assets/creatures/hero/mascot/sniper-back.webp';
  for (const weaponId of ['bronze_rifle', 'bronze_crossbow']) {
    const opts = { jobClass: 'sniper', hasWeapon: true, weaponId, offhandWeaponId: null, weaponType: 'ranged' };
    const front = actor(opts);
    assert.ok(filenames(front).includes(frontBody));
    assert.deepEqual(filenames(items(front)), [icon(weaponId)]);
    assert.ok(!filenames(front).includes('assets/creatures/hero/sniper.webp'), 'the preview has a weapon baked into it');
    const rearOpts = { ...opts, facing: { dx: 0, dy: -1 } };
    const rear = actor(rearOpts);
    assert.ok(filenames(rear).includes(rearBody));
    assert.deepEqual(filenames(items(rear)), [icon(weaponId)]);

    blocked.add(rearBody);
    try {
      const fallback = actor(rearOpts);
      assert.deepEqual(filenames(items(fallback)), [icon(weaponId)]);
      assert.ok(filenames(fallback).includes(frontBody));
    } finally { blocked.clear(); }
  }
});

test('a temporarily missing body or weapon image never shows an old class weapon', () => {
  const gear = { jobClass: 'ranger', hasWeapon: true, weaponType: 'ranged', weaponId: 'bronze_crossbow', offhandWeaponId: null };
  const body = 'assets/creatures/hero/mascot/ranger.webp';
  try {
    const native = filenames(actor(gear));
    assert.ok(native.includes(body));
    assert.ok(native.includes(icon('bronze_crossbow')));
    blocked.add(body);
    assert.deepEqual(filenames(items(actor(gear))), [icon('bronze_crossbow')], 'loading the body keeps the correct stock');
    blocked.add(icon('bronze_crossbow'));
    const partial = actor(gear);
    assert.deepEqual(items(partial), [], 'the item hand stays empty until the real picture loads');
    assert.ok(partial.every(({ src }) => !src?.includes('/hero/')));
  } finally { blocked.clear(); }
});
