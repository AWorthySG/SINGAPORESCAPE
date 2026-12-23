import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABILITY_BY_ID, CLASS_TECHNIQUES, abilitiesFor, vehiclePassive } from '../src/data/abilities.js';
import { classPlaystyle } from '../src/game/classTactics.js';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { restoreSnapshot, snapshot } from '../src/game/save.js';
import { steeringRam } from '../src/game/vehicleRide.js';
import { drawRide } from '../src/render/vehicleRide.js';

function road(cls) {
  const game = new Game({ wildTrees: false });
  game.newGame();
  const walking = game.player.speed();
  game.chooseClass(cls);
  const foe = new NPC('goblin', game.player.x + 1, game.player.y, 0, {});
  foe.maxHp = foe.hp = 1000000;
  game.npcs = [foe];
  return { game, foe, walking };
}

for (const [cls, id, speed] of [['bus_captain', 'last_bus', 1.5], ['delivery_rider', 'last_delivery', 1.85], ['grab_driver', 'phv_on_duty', 1.7]]) {
  test(cls + ' rides from class selection through interruptions and reloads', () => {
    const { game, walking } = road(cls);
    const passive = vehiclePassive(cls);
    assert.equal(passive, ABILITY_BY_ID[id]);
    assert.equal(passive.kind, 'passive');
    assert.equal(passive.tier, 'passive');
    assert.equal(passive.unlock, 1);
    assert.equal(passive.cost, 0);
    assert.equal(passive.cd, 0);
    assert.ok(game.abilityUnlocked(passive));
    assert.deepEqual(game.player.vehicleRide, passive.ride);
    assert.equal(game.player.vehicleRide.cls, cls);
    assert.ok(Math.abs(game.player.speed() / walking - speed) < 1e-9);
    game.tickCount += 100;
    game.playerStun = 1;
    game.player.x += 2;
    game.player.update(0);
    assert.ok(game.abilityActive(id));
    assert.equal(game.player.vehicleRide.until, undefined);

    const loaded = new Game({ wildTrees: false });
    assert.ok(restoreSnapshot(loaded, snapshot(game)));
    assert.deepEqual(loaded.player.vehicleRide, passive.ride);
    assert.ok(loaded.abilityActive(id));
    assert.ok(!loaded.abilityCd[id]);
  });

  test(cls + ' cannot cast or queue the passive and can still strike from the vehicle', () => {
    const { game, foe } = road(cls);
    const passive = vehiclePassive(cls);
    game.player.setAction({ type: 'attack', npc: foe });
    const serial = game.player.attackSerial;
    game.activateAbility(id);
    game.activateAbilityKey('B');
    game.requestAbility(passive);
    assert.equal(game.player.attackSerial, serial);
    assert.equal(foe.hp, foe.maxHp);
    assert.ok(!game.abilityCd[id]);
    assert.ok(!game.armedAbility);
    game.abilityCd[id] = 1;
    assert.equal(game.abilityQueueCandidate(passive), null);
    game.requestAbility(passive);
    assert.ok(!game.queuedAbility);
    game.activateAbilityKey('Z');
    assert.ok(foe.hp < foe.maxHp);
    assert.equal(game.player.vehicleRide.cls, cls);
  });
}

for (const cls of ['bus_captain', 'grab_driver']) test(cls + ' only rams an attacker in the lane, once per normal attack cooldown', () => {
  const { game, foe } = road(cls);
  assert.equal(game.player.vehicleRide.ram, true);
  const p = game.player;
  p.stick = { x: 1, y: 0 };
  const drive = () => steeringRam(game, p.fx - .25, p.fy);
  drive();
  assert.equal(foe.hp, foe.maxHp, 'passing an unengaged monster');
  foe.target = p;
  steeringRam(game, p.fx, p.fy);
  steeringRam(game, p.fx + .25, p.fy);
  p._clear = () => false;
  drive();
  assert.equal(foe.hp, foe.maxHp, 'idle, reversing or blocked');
  p._clear = () => true;
  drive();
  assert.ok(foe.hp < foe.maxHp);
  assert.ok(p.attackCooldown > 0);
  const afterRam = foe.hp;
  drive();
  assert.equal(foe.hp, afterRam);
});

test('three stops empower one normal ram and grant guard on contact', () => {
  const { game, foe } = road('bus_captain');
  const rules = classPlaystyle(game);
  const ram = () => game._offensiveMods(foe, 'melee').dmgM;
  const base = ram();
  const brake = ABILITY_BY_ID.brake_check;
  for (let i = 0; i < 3; i++) rules.activate(game, brake, foe);
  rules.land(game, foe, 10, brake);
  assert.ok(Math.abs(ram() / base - 1.3) < 1e-9);
  rules.land(game, foe, 10, null);
  assert.equal(game.braceTicks, 6);
  assert.equal(ram(), base);
});

test('the delivery bag gets its finisher bonus strictly below 35% life', () => {
  const { game, foe } = road('delivery_rider');
  foe.riderOpened = true;   // past the first strike, so only the finisher bonus differs
  for (const ability of [null, 'quick_drop']) {
    function swing(hp) {
      foe.hp = hp;
      game.armedAbility = ability;
      game.abilityCd.quick_drop = 0;
      const mods = game._offensiveMods(foe, 'melee');
      assert.equal(mods.ability?.id ?? null, ability);
      return mods.dmgM;
    }
    const base = swing(350000);
    assert.ok(Math.abs(swing(349999) / base - 1.28) < 1e-9);
  }
});

// Record the vehicle transformations, with the rider and wheels stationary
// between frames so a change must come from the attack itself.
function pose(cls, facing, u, ability) {
  const transforms = [];
  const ctx = {};
  for (const key of ['save', 'restore', 'beginPath', 'moveTo', 'lineTo', 'closePath', 'fill', 'stroke',
    'ellipse', 'rect', 'quadraticCurveTo', 'fillText', 'drawImage']) ctx[key] = () => {};
  for (const key of ['translate', 'rotate', 'scale', 'transform']) {
    ctx[key] = (...args) => {
      assert.ok(args.every(Number.isFinite), key);
      transforms.push([key, ...args]);
    };
  }
  const anim = u == null ? null : { kind: 'combat', u, hits: [.5], ability };
  assert.ok(drawRide(ctx, cls, 0, 0, 65, facing, 0, false, anim, { dx: 80 * facing, dy: -30 }));
  return transforms;
}

test('vehicle attacks animate on both sides for normal and skill attacks', () => {
  for (const cls of ['bus_captain', 'delivery_rider', 'grab_driver']) {
    const skills = [...abilitiesFor('melee', cls), CLASS_TECHNIQUES[cls]].filter(a => a.kind === 'attack' || a.strike);
    for (const facing of [-1, 1]) {
      const idle = pose(cls, facing);
      for (const ability of [undefined, ...skills.map(a => a.id)]) {
        const contact = pose(cls, facing, .5, ability);
        assert.notDeepEqual(contact, idle, ability);
        assert.notDeepEqual(contact, pose(cls, facing, .18, ability), ability);
      }
    }
  }
});

test('a Delivery Rider\'s first strike on each foe deals 30% more, and again after it respawns', () => {
  const { game, foe } = road('delivery_rider');
  assert.equal(game.player.vehicleRide.firstHit, 0.3);
  const random = Math.random;
  Math.random = () => 0.99;   // no perk extra hits, so each strike is the same apart from the bonus
  try {
    const first = game._offensiveMods(foe, 'melee').dmgM;
    const second = game._offensiveMods(foe, 'melee').dmgM;
    assert.ok(Math.abs(first / second - 1.3) < 1e-9, `${first} vs ${second}`);
    const other = new NPC('goblin', game.player.x - 1, game.player.y, 0, {});
    other.maxHp = other.hp = 1000000;
    assert.ok(Math.abs(game._offensiveMods(other, 'melee').dmgM / second - 1.3) < 1e-9, 'every new foe is surprised');
    foe.respawn();
    assert.ok(Math.abs(game._offensiveMods(foe, 'melee').dmgM / second - 1.3) < 1e-9, 'a respawned foe is surprised again');
  } finally { Math.random = random; }
});

test('the PHV has a distinct steering path for each skill and a centred finish', () => {
  const abilities = ['phv_pickup', 'phv_dropoff', 'phv_slip_road', 'grab_driver_technique'];
  for (const side of [-1, 1]) {
    const drive = id => pose('grab_driver', side, .25, id);
    const paths = new Set([undefined, ...abilities].map(id => JSON.stringify(drive(id))));
    assert.equal(paths.size, abilities.length + 1);
    // Round away sub-pixel error at sin(2π) on returning to the kerb.
    const frame = (u, id) => pose('grab_driver', side, u, id).map(([op, ...values]) =>
      [op, ...values.map(v => Math.round(v * 1e9) || 0)]);
    for (const id of abilities) for (const u of [0, 1]) assert.deepEqual(frame(u, id), frame(null));
  }
});

test('the Bus Captain\'s ride has no first-strike bonus', () => {
  const { game, foe } = road('bus_captain');
  assert.ok(!game.player.vehicleRide.firstHit);
  const random = Math.random;
  Math.random = () => 0.99;
  try {
    const first = game._offensiveMods(foe, 'melee').dmgM;
    assert.ok(Math.abs(first / game._offensiveMods(foe, 'melee').dmgM - 1) < 1e-9);
    assert.ok(!foe.riderOpened);
  } finally { Math.random = random; }
});

test('the delivery bag\'s damage scale climbs by 45% between levels 60 and 100; a sword does not', async () => {
  const { weaponDmgMult, WEAPON_DMG_MULT } = await import('../src/game/combat.js');
  const { game } = road('delivery_rider');
  const scale = (id) => { game.equipment.slots.weapon = id; return weaponDmgMult(game.equipment) / WEAPON_DMG_MULT[id.replace(/^[a-z]+_/, '')]; };
  assert.equal(scale('adamant_delivery_bag'), 1);                       // level 30: below the ramp
  assert.equal(scale('dragon_delivery_bag'), 1);                        // level 60: the ramp starts
  assert.ok(Math.abs(scale('obsidian_delivery_bag') - 1.225) < 1e-9);   // level 80: halfway
  assert.ok(Math.abs(scale('orichalcum_delivery_bag') - 1.45) < 1e-9);  // level 100: full
  assert.ok(Math.abs(scale('aurora_delivery_bag') - 1.45) < 1e-9);      // and it stays there
  assert.equal(scale('orichalcum_sword'), 1);
});

// Where the courier bag is drawn (the translate before its rotate) and how
// many strokes the frame makes, for one moment of a Delivery Rider swing.
function bagFrame(u, extra = {}) {
  const ctx = { strokes: 0 }; let last = null, bag = null, tilt = 0;
  for (const key of ['save', 'restore', 'beginPath', 'moveTo', 'lineTo', 'closePath', 'fill',
    'ellipse', 'rect', 'quadraticCurveTo', 'fillText', 'drawImage', 'scale', 'transform']) ctx[key] = () => {};
  ctx.stroke = () => { ctx.strokes++; };
  ctx.translate = (x, y) => { last = [x, y]; };
  ctx.rotate = (r) => { bag = last; tilt = r; };
  drawRide(ctx, 'delivery_rider', 0, 0, 43, 1, 0, false, { kind: 'combat', u, hits: [.5], ...extra }, { dx: 52, dy: -6 });
  return { bag, tilt, strokes: ctx.strokes };
}

test('the delivery bag swings smoothly, settles back on the rack and only smears when effects are on', () => {
  for (const ability of [undefined, 'quick_drop', 'express_delivery']) {
    let prev = bagFrame(0, { ability });
    for (let u = .004; u <= 1.0001; u += .004) {
      const now = bagFrame(u, { ability });
      assert.ok(Math.hypot(now.bag[0] - prev.bag[0], now.bag[1] - prev.bag[1]) < 5, `bag jumps at u=${u.toFixed(3)} (${ability})`);
      assert.ok(Math.abs(now.tilt - prev.tilt) < .2, `bag flips at u=${u.toFixed(3)} (${ability})`);
      prev = now;
    }
    const end = bagFrame(1, { ability }).bag, start = bagFrame(0, { ability }).bag;
    assert.ok(Math.hypot(end[0] - start[0], end[1] - start[1]) < 1e-6, ability);
  }
  // Wound back behind the rider before the sweep, well out ahead at contact.
  assert.ok(bagFrame(.24).bag[0] < 12);
  assert.ok(bagFrame(.5).bag[0] > 100);
  // The sweep's smear and the contact pop are extra strokes, dropped in low
  // graphics and reduced motion.
  for (const u of [.47, .52]) {
    assert.ok(bagFrame(u).strokes > bagFrame(u, { low: true }).strokes, `low graphics at u=${u}`);
    assert.ok(bagFrame(u).strokes > bagFrame(u, { calm: true }).strokes, `reduced motion at u=${u}`);
  }
});
