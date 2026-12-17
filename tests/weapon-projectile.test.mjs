import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { CLASSES, starterWeapon } from '../src/data/classes.js';
import { ITEMS } from '../src/data/items.js';
import { airborne, shotLift } from '../src/render/airdepth.js';
import { censerBolt, trackCenserShot } from '../src/render/censerSwing.js';
import { drawRodHook, isSpellShot } from '../src/render/fxdepth.js';
import { HERO_CLIPS, blowMs, heroAnimFrame, projectileRelease, strikeClock } from '../src/render/heroanim.js';
import { releasedItem } from '../src/render/heldWeapons.js';
import { Renderer, releaseHeroShots } from '../src/render/renderer.js';
import { heroView } from '../src/render/motionkit.js';
import { drawProfessionShot } from '../src/render/professionShots.js';
import { drawFlight, rangedKind } from '../src/render/skills/flight.js';

test('all ranged weapons paint moving shots when the preview seeks backwards with reduced effects', () => {
  const weapons = CLASSES.filter(cls => cls.style === 'ranged').map(cls => cls.weapon);
  const noop = () => {};
  for (const gun of [...weapons, 'crossbow', 'chakram']) {
    const shot = { gun, kind: rangedKind(gun), x: 30, y: 48, ex: 170, ey: 43, maxLife: 320, arc: 7,
      crossbow: gun === 'crossbow' };
    assert.ok(shot.kind, gun);
    for (const t of [.75, .25]) {
      let firstX, painted = 0;
      const ink = () => painted++;
      const ctx = { globalAlpha: 1, save: noop, restore: noop, translate(x, y) {
        assert.ok(Number.isFinite(x) && Number.isFinite(y), gun);
        firstX ??= x;
      }, scale: noop, rotate: noop, clip: noop, beginPath: noop, closePath: noop, moveTo: noop,
      lineTo: noop, quadraticCurveTo: noop, bezierCurveTo: noop, arc: noop, ellipse: noop, rect: noop,
      fill: ink, stroke: ink, fillRect: ink, drawImage: ink };
      drawFlight(ctx, shot, t, { calm: true, detail: false });
      assert.ok(painted > 0, gun);
      assert.equal(firstX, shot.x + (shot.ex - shot.x) * t, gun);
    }
  }
});

function paintArrow(shot, life = shot.life, { calm = true, ...quality } = {}) {
  const fills = [], strokes = [], positions = [], paths = [], noop = () => {};
  const record = (name) => (...args) => paths.push([name, ...args]);
  const ctx = { globalAlpha: 1, save: noop, restore: noop, clip: noop, fillRect: noop,
    translate: (...xy) => positions.push(xy), rotate: noop, scale: noop,
    beginPath: record('begin'), closePath: record('close'), moveTo: record('move'), lineTo: record('line'),
    quadraticCurveTo: record('curve'), bezierCurveTo: record('bezier'), arc: record('arc'), ellipse: record('ellipse'),
    fill() { fills.push(this.fillStyle); }, stroke() { strokes.push(this.strokeStyle); } };
  Renderer.prototype._drawProjectiles.call({ ctx, game: { effects: [{ ...shot, life }], ...quality } }, 0, 0, calm);
  return { fills, strokes, positions, paths };
}

test('each kind of arrow draws its own tip silhouette in flight', () => {
  const shot = { type: 'projectile', kind: 'arrow', x: 100, y: 20, ex: 240, ey: 50, life: 110, maxLife: 220 };
  const tip = (effect) => {
    const { paths } = paintArrow(effect);
    const start = paths.findIndex(([cmd, x, y]) => cmd === 'move' && x === 0 && y === 0);
    const end = paths.findIndex(([cmd], index) => cmd === 'close' && index > start);
    assert.ok(start >= 0 && end > start, `${effect.ammo} draws a closed point at the flight anchor`);
    return paths.slice(start, end);
  };
  const ammoIds = Object.keys(ITEMS).filter((id) => ITEMS[id].arrowStr != null);
  const silhouettes = new Set(ammoIds.map((ammo) => JSON.stringify(tip({ ...shot, ammo }))));
  assert.equal(silhouettes.size, ammoIds.length, 'the ammo tips differ in shape as well as colour');
  assert.notDeepEqual(tip({ ...shot, ammo: 'iron_arrow', crossbow: true }), tip({ ...shot, ammo: 'iron_arrow' }),
    'the same ammunition has a compact bolt head in a crossbow');
});

test('arrows leave a short wake behind the tip after release', () => {
  const shot = { type: 'projectile', kind: 'arrow', jobClass: 'archer', ammo: 'rune_arrow',
    x: 120, y: 40, ex: 320, ey: 40, arc: 12, maxLife: 480 };
  const active = { calm: false };
  const wakeStart = ({ paths }) => paths.find(([cmd, x]) => cmd === 'move' && x >= shot.x)?.[1];
  const high = wakeStart(paintArrow(shot, 240, active));
  const low = wakeStart(paintArrow(shot, 240, { ...active, lowFx: true }));
  assert.ok(high >= shot.x && high < low && low < 220, 'the wake trails the point and shortens on Low graphics');
  assert.equal(wakeStart(paintArrow(shot, 480, active)), undefined, 'the wake does not appear before flight');
  assert.equal(wakeStart(paintArrow(shot, 240)), undefined, 'reduced motion keeps the projectile without a wake');
});

test('a crossbow shot keeps its bolt appearance if the hero switches to a bow', () => {
  const game = new Game();
  game.start();
  game.chooseClass('archer');
  const from = game.player.renderCenter();
  const target = { renderCenter: () => ({ x: from.x + 100, y: from.y }) };

  game.equipment.set('weapon', 'iron_crossbow');
  game._projectile(target, '#fff', game._shotKind({ weaponType: game.weaponType() }));
  const bolt = game.effects.at(-1);

  game.equipment.set('weapon', 'shortbow');
  game._projectile(target, '#fff', game._shotKind({ weaponType: game.weaponType() }));
  const arrow = game.effects.at(-1);

  assert.equal(bolt.crossbow, true);
  assert.equal(arrow.crossbow, false);
  assert.equal(bolt.kind, arrow.kind);
  assert.equal(bolt.life, arrow.life, 'both use the existing physical shot clock');
  assert.equal(shotLift(bolt, 0.5), 0, 'the bolt flies straight');
  assert.ok(shotLift(arrow, 0.5) > 0, 'the arrow still arcs');
});

test('an arrow arrives before its impact fades at the end of the shot', () => {
  const shot = { type: 'projectile', kind: 'arrow', ammo: 'rune_arrow', x: 20, y: 40, ex: 100, ey: 80,
    arc: 14, maxLife: 360, contact: 120 };
  assert.deepEqual(paintArrow(shot, 240).positions, [[60, 46]], 'half of the 240ms flight reaches the midpoint of the bow arc');
  assert.deepEqual(paintArrow({ ...shot, crossbow: true }, 240).positions, [[60, 60]], 'a bolt flies straight across the same distance');
  const contact = paintArrow(shot, 120);
  assert.deepEqual(contact.positions, [[100, 80]], 'the impact begins at the target as soon as flight ends');
  assert.deepEqual(paintArrow(shot, 30).positions, contact.positions, 'the fading impact stays at the target');
  assert.ok(contact.fills.includes('#4ec3e0'), 'the impact keeps the rune arrow palette');
  const impactPaint = (effect) => {
    const { fills, strokes } = paintArrow(effect, effect.contact - 25, { calm: false });
    return { fills, strokes };
  };
  assert.deepEqual(impactPaint({ ...shot, crit: true }), impactPaint(shot), 'critical impacts keep the same ammo colours');
});

test('critical ranged shots keep their weapon and ammunition colours', () => {
  const game = new Game();
  const perks = game.perkMods.bind(game);
  game.perkMods = (mode) => ({ ...perks(mode), extra: 0 });
  const fight = (jobClass, critical) => {
    game.jobClass = jobClass;
    game.equipment.set('weapon', starterWeapon(jobClass));
    if (jobClass === 'archer') game.inventory.add('steel_arrow', 8);
    game.equipment.setAmmo(jobClass === 'archer' ? 'rune_arrow' : null, 1);
    game.effects.length = 0;
    game._critHit = (damage) => Game.prototype._critHit.call(game, Math.max(1, damage), critical ? 1 : 0);
    game._aoeCrit = (damage, area) => {
      game._aoeCritCh = critical ? 1 : 0;
      return Game.prototype._aoeCrit.call(game, damage, area);
    };
    const nearbyDummy = (dy) => {
      const dummy = new NPC('chicken', game.player.x + 2, game.player.y + dy, 0);
      dummy.hp = dummy.maxHp = 1e6;
      return dummy;
    };
    game._shortbowFan = () => [nearbyDummy(1)];
    game._rangedAttack(nearbyDummy(0));
    const shots = game.effects.filter((e) => e.type === 'projectile');
    assert.ok(shots.length > 0);
    assert.ok(shots.every((shot) => shot.crit === critical), 'the strike flags every direct and fanned shot');
    if (critical) assert.ok(game.effects.some((e) => e.type === 'hitsplat' && e.critX > 0), 'critical damage still uses a critical hitsplat');
    return shots;
  };
  const arrows = fight('archer', false), critArrows = fight('archer', true);
  assert.ok(arrows.length > 3, 'the shortbow sent an arrow into the second dummy too');
  assert.deepEqual(arrows.map((shot) => shot.contact), [120, 0, 0, 120], 'only the first arrow and the fan arrow show contact');
  assert.deepEqual(critArrows.map((shot) => shot.color), arrows.map((shot) => shot.color));
  assert.equal(game.equipment.ammo?.id, 'steel_arrow', 'the final rune arrow triggered a reload');
  assert.ok(critArrows.every((shot) => shot.ammo === 'rune_arrow'), 'all shots in the spread retain the fired rune arrow');
  const paint = paintArrow(arrows[0]).fills;
  assert.ok(paint.includes('#4ec3e0'), 'the archer fires a painted rune arrowhead');
  assert.deepEqual(paintArrow(critArrows[0]).fills, paint, 'critical hits keep the same painted ammo colours');

  const [flash] = fight('event_photographer', false), [criticalFlash] = fight('event_photographer', true);
  assert.equal(flash.kind, 'camera_flash');
  assert.equal(criticalFlash.color, flash.color, 'the camera keeps its flash colour');
});

test('thrown projectiles remember the exact item and which hand threw it', () => {
  const game = new Game();
  game.start();
  game.chooseClass('ninja');
  const from = game.player.renderCenter();
  const target = { renderCenter: () => ({ x: from.x + 100, y: from.y }) };
  game.equipment.set('weapon', 'iron_shuriken');
  game.equipment.set('shield', 'steel_shuriken');
  game._projectile(target, '#fff', 'shuriken');
  assert.equal(game.effects.at(-1).thrown, 'iron_shuriken');
  game._hand = 'off';
  game._projectile(target, '#fff', 'shuriken');
  assert.equal(game.effects.at(-1).thrown, 'steel_shuriken');
  game._hand = null;
  game.equipment.set('weapon', 'iron_chakram');
  game._projectile(target, '#fff', 'shuriken');
  assert.equal(game.effects.at(-1).thrown, 'iron_chakram');
});

test('player shot arts wait for their own clip release and keep a full flight', () => {
  const game = new Game();
  const renderer = { game };
  const target = { renderCenter: () => ({ x: game.player.renderCenter().x + 100, y: game.player.renderCenter().y }) };
  const cases = [
    ['archer', 'shortbow', 'arrow', 'bow_quick'], ['ranger', 'longbow', 'arrow', 'bow'],
    ['archer', 'iron_crossbow', 'arrow', 'crossbow'], ['sniper', 'iron_rifle', 'bullet', 'rifle'],
    ['pistoler', 'iron_pistol', 'bullet', 'pistol_one'], ['ninja', 'iron_shuriken', 'shuriken', 'throw'],
    ['ninja', 'iron_chakram', 'shuriken', 'throw_wide'], ['merchant', 'iron_cane', 'coin', 'coin_toss'],
    ['fisher', 'bronze_casting_rod', 'rod_hook', 'rod_cast'],
    ['tailor', 'bronze_thread_spool', 'sewing_needle', 'spool_cast'],
    ['tuition_teacher', 'bronze_workbook', 'marking_pen', 'workbook_cast'],
    ['wizard', 'staff', 'bolt', 'cast'], ['sorcerer', 'apprentice_wand', 'bolt', 'flick'],
    ['priest', 'iron_orb', 'bolt', 'orb'], ['zealot', 'iron_censer', 'bolt', 'censer'],
  ];
  for (const [i, [cls, id, kind, clip]] of cases.entries()) {
    game.jobClass = cls;
    game.equipment.set('weapon', id);
    game.effects = [];
    game._swingToward(game.player, target);
    game._projectile(target, '#fff', kind);
    const shot = game.effects[0], start = 1000 + i * 500;
    const frame = heroAnimFrame(game, start);
    assert.equal(frame.id, clip);
    // The clip's own length: a Sniper's rifle pose may take longer than the swing to settle.
    const release = start + frame.hits[0] * blowMs(game, HERO_CLIPS[clip]);
    assert.deepEqual(projectileRelease(game, shot), { time: release, serial: game.player.attackSerial });
    shot.life -= 12;
    Renderer.prototype._holdForStrike.call(renderer, start);
    assert.equal(shot._showAt, release);
    assert.equal(shot.life, shot.maxLife, `${clip} keeps the projectile before launch`);
    const before = heroAnimFrame(game, release - 1);
    assert.ok(shot._showAt > release - 1);
    assert.equal(releasedItem(id, { anim: before }), false);
    const launched = heroAnimFrame(game, release + 1);
    Renderer.prototype._holdForStrike.call(renderer, release + 1);
    assert.equal(shot._launched, true, `${clip} shows its projectile on release`);
    assert.equal(shot.life, shot.maxLife);
    if (kind === 'shuriken') assert.equal(releasedItem(id, { anim: launched }), true);
  }
});

test('a marking pen flies slower and draws a red cross on the target at contact', () => {
  const game = new Game();
  const from = game.player.renderCenter();
  const target = { alive: true, renderCenter: () => ({ x: from.x + 100, y: from.y }) };
  const penFlight = game._projectile(target, '#f00', 'marking_pen', 0, false, { landed: true });
  const paperFlight = game._projectile(target, '#f00', 'quiz_paper');
  assert.ok(penFlight > paperFlight);
  const shot = game.effects.find((e) => e.kind === 'marking_pen');
  shot.life = shot.contact;
  target.renderCenter = () => ({ x: from.x + 110, y: from.y + 8 });
  const points = [], strokes = [], positions = [], noop = () => {};
  const ctx = { globalAlpha: 1, save: noop, restore: noop, beginPath: noop,
    translate: (...xy) => positions.push(xy), moveTo: (...xy) => points.push(xy),
    lineTo: (...xy) => points.push(xy), stroke: () => strokes.push(ctx.strokeStyle) };
  drawProfessionShot(ctx, shot, 0, 0, { calm: true });
  assert.deepEqual(positions, [[from.x + 110, from.y]]);
  assert.deepEqual(points, [[-5, -5], [5, 5], [5, -5], [-5, 5]]);
  assert.equal(strokes.at(-1), '#cf2439');
});

test('the hook launches at the rod tip and the line follows the moving tip during flight', () => {
  const points = [];
  const quad = [];
  const translations = [];
  const noop = () => {};
  const ctx = { getTransform: () => ({ a: 2, d: 3, e: 9, f: 12 }), globalAlpha: 1,
    save: noop, restore: noop, beginPath: noop, stroke: noop, arc: noop, lineTo: noop, rotate: noop, scale: noop,
    moveTo: (...p) => points.push(p), quadraticCurveTo: (...p) => quad.push(p), translate: (...p) => translations.push(p) };
  const shot = { type: 'projectile', kind: 'rod_hook', x: 40, y: 42, ex: 170, ey: 90, arc: 12 };
  assert.ok(!isSpellShot(shot) && !airborne(shot), 'the compact hook uses the physical projectile layer');
  drawRodHook(ctx, shot, 0, 10, 20, { x: 109, y: 87 }, false);
  assert.deepEqual(points[0], [50, 25]);
  assert.deepEqual(translations[0], [50, 25], 'the hook starts exactly at the drawn tip');
  assert.deepEqual([shot.rodX, shot.rodY], [60, 45]);
  points.length = quad.length = translations.length = 0;
  drawRodHook(ctx, shot, 0.5, 20, 30, { x: 79, y: 48 }, false);
  assert.deepEqual(points[0], [35, 12], 'the line follows the new tip after the camera and arm move');
  assert.deepEqual(translations[0], [95, 25.5], 'the hook still flies from its original position');
  assert.deepEqual(quad[0].slice(2), translations[0], 'the line reaches the hook eye');
});

test('alternating dual shots keep their hand order even at identical sampled swing progress', () => {
  const game = new Game();
  game.jobClass = 'pistoler';
  game.equipment.set('weapon', 'iron_pistol');
  game.equipment.set('shield', 'iron_pistol');
  const target = { renderCenter: () => ({ x: game.player.renderCenter().x + 100, y: game.player.renderCenter().y }) };
  assert.equal(heroAnimFrame(game, 1500).kind, 'pose');
  game._swingToward(game.player, target);
  assert.equal(heroAnimFrame(game, 1516).id, 'pistols');
  const marker = { attackSerial: game.player.attackSerial };
  const afterContact = Math.max(projectileRelease(game, marker).time,
    projectileRelease(game, { ...marker, shotHand: 'off' }).time) + 50;
  // Both frames read swingProgress() === 0. The attack marker still restarts
  // after the release, and groups the shots from attacks between frames.
  game._swingToward(game.player, target);
  game._projectile(target, '#fff', 'bullet');
  game._swingToward(game.player, target);
  game._hand = 'off';
  game._projectile(target, '#fff', 'bullet');
  game._hand = null;
  const [main, off] = game.effects;
  const frame = heroAnimFrame(game, afterContact);
  assert.equal(frame.id, 'pistols_b');
  assert.equal(frame.u, 0);
  assert.equal(main.shotHand, 'main');
  assert.equal(off.shotHand, 'off');
  assert.ok(projectileRelease(game, off).time < projectileRelease(game, main).time);
  assert.equal(projectileRelease(game, main).serial, frame.attackSerial);
  assert.equal(projectileRelease(game, { type: 'projectile', kind: 'bullet' }), null, 'untagged shots are unaffected');
});

test('a volley keeps the firing hand, projection row and fan after the actor and camera move', () => {
  const view = Object.create(Renderer.prototype);
  const target = { alive: true, hp: 10, renderCenter: () => ({ x: 200, y: 88 }) };
  const shot = (hand, offset) => ({ type: 'projectile', kind: 'bullet', fromCaster: true, shotHand: hand,
    _launchSerial: 7, target, targetOffsetY: offset, x: 45, y: 25, ex: 180, ey: 75, life: 100, maxLife: 100 });
  const shots = [shot('off', 2), shot('main', -2), shot('main', 0)];
  for (const s of shots) view._queueShotHand(s);
  const hands = view._shotHands;
  const matrix = { a: 2, d: 3, e: 12, f: 16 };
  Object.assign(hands.main, { x: 92, y: 61, serial: 7 });
  Object.assign(hands.off, { x: 62, y: 70, serial: 7 });
  releaseHeroShots(hands, matrix, 30, 10, 55);
  assert.deepEqual(shots.map(s => [s.x, s.y, s.ex, s.ey]), [
    [55, 28, 200, 82], [70, 25, 200, 78], [70, 25, 200, 80],
  ]);
  for (const s of shots) {
    assert.equal(view._fxRow(s, 10, {}), 45);
    s.life = 0;
    assert.equal(view._fxRow(s, 10, {}), 90);
  }
  hands.off.x += 40;
  target.renderCenter = () => ({ x: 290, y: 100 });
  releaseHeroShots(hands, matrix, 5, 12, 63);
  assert.deepEqual([shots[0].x, shots[0].ex], [55, 200]);
  const late = shot('off', 0);
  late._launchSerial = 6;
  view._queueShotHand(late);
  releaseHeroShots(hands, matrix, 5, 12, 63);
  assert.deepEqual([late.x, late.y], [45, 25], 'a different swing cannot donate its pose');
});

test('the fast first shot clears a turn to a target directly north or south', () => {
  const game = new Game();
  game.jobClass = 'pistoler';
  game.attackInterval = () => .25;
  game.equipment.set('weapon', 'iron_pistol');
  game.equipment.set('shield', 'iron_pistol');
  const p = game.player, c = p.renderCenter();
  const initial = p.facing;
  heroView(p, false, 0);
  for (const [start, dy] of [[100, -1], [600, 1]]) {
    game._swingToward(p, { renderCenter: () => ({ x: c.x, y: c.y + dy * 75 }) });
    const f = heroAnimFrame(game, start);
    assert.equal(f.look.facing.dy, dy);
    assert.equal(f.look.elevation, dy);
    assert.equal(p.facing, initial);
    heroView(p, dy < 0, start, false, f.turnMs);
    const contact = heroView(p, dy < 0, start + Math.min(...f.hits) * p.swingDur, false, f.turnMs);
    assert.equal(contact.width, 1);
    assert.equal(contact.rear, dy < 0);
  }
});

test('a close dual strike uses the same slowed clock for the off-hand marker and pose', () => {
  const game = new Game();
  game.jobClass = 'rogue';
  game.equipment.set('weapon', 'iron_dagger');
  game.equipment.set('shield', 'steel_dagger');
  const target = { renderCenter: () => ({ x: game.player.renderCenter().x + 16, y: game.player.renderCenter().y }) };
  game._swingToward(game.player, target);
  heroAnimFrame(game, 1000);
  game._swingToward(game.player, target);
  game.hitStop = 120;
  const first = heroAnimFrame(game, 1500);
  const clock = strikeClock(game);
  assert.equal(first.id, 'cross_dual');
  assert.equal(clock.firstHitAt, clock.hitTimes[0]);
  assert.ok(clock.hitTimes[1] - clock.firstHitAt < 120, 'the contact occurs during the slow phase');
  const frame = heroAnimFrame(game, clock.hitTimes[1]);
  assert.ok(Math.abs(frame.u - first.hits[1]) < 1e-9, 'the off-hand strikes when its impact shows');
});

test('a staged censer bolt uses its own recorded flame without shortening the flight', () => {
  const ctx = { getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) };
  const game = { camera: { dpr: 1, zoom: 1, tilt: 0 } };
  trackCenserShot(ctx, 0.48, 2500, 30, 20, 21);
  const bolt = { kind: 'bolt', censer: true, x: 0, y: 0, _launchSerial: 21 };
  const launched = censerBolt(bolt, 0.1, game, 2500, 0, 0);
  assert.equal(launched.t, 0.1);
  assert.equal(launched.e.x, 30);
  assert.equal(launched.e.y, 20);
  const stale = { kind: 'bolt', censer: true, x: 0, y: 0, _launchSerial: 20 };
  assert.equal(censerBolt(stale, 0.1, game, 2500, 0, 0), null);
});
