// Hero animation clips (src/render/heroanim.js): every life-skill action and
// every weapon type has a clip, clips are well formed, and drawing a hero in
// each of them (every class rig, and the single-picture fallback) never throws.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_WEAPON_TYPES } from '../src/data/items.js';
import { CLASSES, starterWeapon } from '../src/data/classes.js';
import { CONSTRUCT } from '../src/data/construction.js';
import { FLETCH } from '../src/data/trades.js';
import {
  HERO_CLIPS, HERO_CHANNELS, SKILL_ACTION_TYPES, WEAPON_CLIP, DUAL_CLIPS, actionClipId, actionPropId, weaponClipId,
  sampleHeroClip, heroAnimFrame, blendHeroFrame, CLIP_BLEND_MS, FISHING, attachFishing, drawFishingGear, blowMs, strikeClock,
  drawHeroArm, drawPictureTool, drawWeaponTrail, kiteHand, armInFront, propPoint, projectileRelease,
} from '../src/render/heroanim.js';
import { OBJECTS } from '../src/data/objects.js';
import { EventBus } from '../src/core/events.js';
import { drawPlayer } from '../src/render/sprites.js';
import { ITEMS } from '../src/data/items.js';
import { drawEquippedArms } from '../src/render/appearanceart.js';
import { heldMotion, hoseNozzlePoint, supportPoint } from '../src/render/heldWeapons.js';
import { fieldGearId } from '../src/data/fieldMaterials.js';
import { dualType } from '../src/game/equipment.js';
import { COMBAT_BEAT_MS } from '../src/config.js';

// One representative action of each kind (and each variant a clip depends on).
const ACTIONS = [
  { type: 'reclaim', obj: { def: { gives: 'potato_curry_puff' } } },
  { type: 'woodcut', obj: {} }, { type: 'mine', obj: {} }, { type: 'forage', obj: {} }, { type: 'garden', obj: {} }, { type: 'songbird', t: 2 },
  ...['net', 'rod', 'lobster_pot', 'harpoon'].map((tool) => ({ type: 'fish', obj: { def: { tool } } })),
  { type: 'cook', rawId: 'raw_barramundi' }, { type: 'cookdish' }, { type: 'smelt', recipe: { inputs: [{ id: 'copper_ore', qty: 1 }] } },
  { type: 'smith' }, { type: 'craft', recipe: { tool: 'chisel' } }, { type: 'hunt' }, { type: 'dive' }, { type: 'excavate' },
  ...['arrow_shaft', 'bronze_arrow'].map((result) => ({ type: 'recipe', skill: 'fletching', recipe: FLETCH.find((r) => r.result === result) })),
  { type: 'recipe', skill: 'herblore', recipe: { inputs: [['vial', 1]] } },
  { type: 'recipe', skill: 'archaeology', recipe: { inputs: [['encrusted_relic', 1]] } },
  ...['plank', 'brick', 'wooden_stool'].map((result) => ({ type: 'recipe', skill: 'construction', recipe: CONSTRUCT.find((r) => r.result === result) })),
  { type: 'firemake' }, { type: 'wau', t: 3, kite: 'wau_bulan' }, { type: 'farm', obj: {} }, { type: 'farm', seed: 'durian_seed', obj: {} }, { type: 'farm', obj: { crop: 'x', growLeft: 0 } }, { type: 'hive', mode: 'harvest', obj: {} }, { type: 'hive', mode: 'stock', obj: {} }, { type: 'pen', mode: 'collect', obj: {} }, { type: 'pen', mode: 'feed', obj: {} }, { type: 'orchid', job: 'pot', kind: 'pigeon_orchid' }, { type: 'orchid', job: 'cut' },
  { type: 'thieve' }, { type: 'stall' },
  ...['agility_balance', 'agility_net', 'agility_rope', 'agility_ledge', 'agility_zip', 'agility_course'].map((objId) => ({ type: 'agility', obj: { objId } })),
  { type: 'pray' }, { type: 'rest' }, { type: 'bury' }, { type: 'offer' },
];

test('every life-skill action and variant maps to its own clip', () => {
  for (const type of SKILL_ACTION_TYPES) assert.ok(ACTIONS.some((a) => a.type === type), `${type} is exercised`);
  const ids = new Set();
  for (const a of ACTIONS) {
    const id = actionClipId(a);
    assert.ok(id && HERO_CLIPS[id], `${a.type} -> ${id}`);
    assert.ok(HERO_CLIPS[id].hands, `${id} is acted with tool-holding arms`);
    ids.add(id);
  }
  assert.ok(ids.size >= 25, `distinct clips for the variants (${ids.size})`);
  assert.equal(actionClipId({ type: 'walk' }), null, 'walking and talking are not life skills');
  assert.equal(actionClipId({ type: 'farm', obj: { crop: 'x', growLeft: 5 } }), null, 'looking at a growing crop needs no clip');
});

test('the hero holds the right tool for the job', () => {
  const game = { equipment: { get: () => null }, inventory: { slots: [] } };
  assert.equal(actionPropId(game, { type: 'woodcut' }), 'bronze_axe');
  assert.equal(actionPropId(game, { type: 'mine' }), 'bronze_pickaxe');
  assert.equal(actionPropId(game, { type: 'fish', obj: { def: { tool: 'harpoon' } } }), 'harpoon');
  assert.equal(actionPropId(game, { type: 'fish', obj: { def: { tool: 'rod' } } }), 'fishing_rod');
  assert.equal(actionPropId(game, { type: 'smith' }), 'hammer');
  assert.equal(actionPropId(game, { type: 'cook', rawId: 'raw_barramundi' }), 'raw_barramundi');
  const arrow = { type: 'recipe', skill: 'fletching', recipe: FLETCH.find((r) => r.result === 'bronze_arrow') };
  const shaft = { ...arrow, recipe: FLETCH.find((r) => r.result === 'arrow_shaft') };
  assert.equal(actionPropId(game, shaft), 'knife');
  assert.equal(actionClipId(shaft), 'fletch');
  assert.equal(actionPropId(game, arrow), 'arrow_shaft');
  assert.equal(actionClipId(arrow), 'fletch_bind');
  assert.equal(actionPropId(game, { type: 'recipe', skill: 'herblore' }), 'herb_mortar');
  assert.equal(actionClipId({ type: 'craft', recipe: { inputs: [{ id: 'clay', qty: 1 }] } }), 'throw_pot');
  assert.equal(actionPropId(game, { type: 'smelt', recipe: { inputs: [{ id: 'copper_ore', qty: 1 }] } }), 'copper_ore');
  // The axe actually wielded wins over the default.
  const wielding = { equipment: { get: () => 'bronze_axe' }, inventory: { slots: [] } };
  assert.equal(actionPropId(wielding, { type: 'woodcut' }), 'bronze_axe');
});

test('cooking sets the food over the heat and retracts with an empty hand', () => {
  const clip = HERO_CLIPS.cook, prop = { tool: 'raw_barramundi' };
  assert.equal(clip.loop, false);
  const set = sampleHeroClip('cook', clip.beat, prop);
  assert.equal(set.tool, prop.tool);
  assert.ok(set.ch.crouch > sampleHeroClip('cook', .25, prop).ch.crouch);
  for (let u = 0; u <= 100; u++) assert.ok(Math.abs(sampleHeroClip('cook', u / 100, prop).ch.prop) <= .25);
  const retract = sampleHeroClip('cook', .8, prop);
  assert.equal(retract.tool, null);
  assert.ok(retract.ch.bx < set.ch.bx);
});

test('every weapon type (main and secondary) has an attack clip', () => {
  assert.deepEqual(Object.keys(WEAPON_CLIP).sort(), [...ALL_WEAPON_TYPES].sort(), 'only current weapon types dispatch attack clips');
  for (const type of ALL_WEAPON_TYPES) {
    assert.ok(WEAPON_CLIP[type], `${type} has a clip`);
    assert.ok(HERO_CLIPS[weaponClipId(type)], `${type} clip exists`);
  }
  assert.equal(weaponClipId('dagger', true), 'stab_dual', 'dual daggers alternate hands');
  assert.equal(weaponClipId(null), 'punch', 'bare fists punch');
  const distinct = new Set(ALL_WEAPON_TYPES.map((t) => weaponClipId(t)));
  assert.ok(distinct.size >= 24, `weapon types have distinct choreography (${distinct.size})`);
});

test('clips stay finite; attacks start and end at rest; loops close', () => {
  for (const [id, clip] of Object.entries(HERO_CLIPS)) {
    for (let i = 0; i <= 50; i++) {
      const f = sampleHeroClip(id, i / 50);
      for (const ch of HERO_CHANNELS) assert.ok(Number.isFinite(f.ch[ch]), `${id}/${ch}`);
    }
    if (clip.loop) {
      const a = sampleHeroClip(id, 0).ch, b = sampleHeroClip(id, 1).ch;
      for (const ch of HERO_CHANNELS) assert.ok(Math.abs(a[ch] - b[ch]) < 1e-9, `${id}/${ch} loops without a jump`);
    }
  }
  for (const id of new Set([...Object.values(WEAPON_CLIP), ...Object.values(DUAL_CLIPS).flat(), 'punch'])) {
    for (const u of [0, 1]) {
      const f = sampleHeroClip(id, u).ch;
      // `plant` is the share of weight kept grounded: 1 for the whole attack.
      for (const ch of HERO_CHANNELS) if (ch !== 'trail' && ch !== 'trail2' && ch !== 'plant') assert.ok(Math.abs(f[ch]) < 1e-9, `${id}/${ch} rests at ${u}`);
      assert.equal(f.plant, 1, `${id} keeps its weight planted at ${u}`);
    }
    const moves = Array.from({ length: 21 }, (_, i) => sampleHeroClip(id, i / 20).ch)
      .some((c) => HERO_CHANNELS.some((ch) => ch !== 'trail' && ch !== 'plant' && Math.abs(c[ch]) > 0.3));
    assert.ok(moves, `${id} actually moves`);
  }
});

test('Rogue daggers alternate level thrusts and close cuts, with a separate beat per blade', () => {
  const frame = (id, u) => sampleHeroClip(id, u, { jobClass: 'rogue', weapon: 'dagger' });
  const wrist = (id, u, hand) => {
    const { turn, length } = heldMotion('bronze_dagger', { jobClass: 'rogue', anim: frame(id, u) }, hand);
    return [Math.sin(turn) * length, Math.cos(turn) * length];
  };
  const stab = weaponClipId('dagger', false, 0), slash = weaponClipId('dagger', false, 1);
  assert.equal(frame(stab, 0).trail.kind, 'line');
  assert.equal(frame(slash, 0).trail.kind, 'arc');
  // The chamber is the wrist's furthest draw-back before contact. The
  // shorter wind-up (#1195) reaches it at about a quarter of the clip.
  const hit = frame(stab, 0).hits[0], contact = wrist(stab, hit, 'main');
  const chamber = Array.from({ length: 40 }, (_, i) => wrist(stab, hit * i / 40, 'main'))
    .reduce((a, b) => (b[0] < a[0] ? b : a));
  assert.ok(contact[0] - chamber[0] > 8);
  assert.ok(Math.abs(contact[1] - chamber[1]) < 0.1);
  for (const [index, pair] of [['line', 'arc'], ['arc', 'line']].entries()) {
    const id = weaponClipId('dagger', true, index);
    const { trail, trail2, hits } = frame(id, 0);
    assert.deepEqual([trail.kind, trail2.kind], pair);
    assert.ok(hits[0] < hits[1]);
    assert.ok(wrist(id, hits[1], 'off')[0] > 10, 'the rear hand moves across the body');
  }
});

test('the spear thrust only pierces (no arc) while the warhammer comes down hard', () => {
  let maxReach = 0, minReach = 0;
  for (let i = 0; i <= 50; i++) {
    const c = sampleHeroClip('thrust', i / 50).ch;
    assert.ok(Math.abs(c.sword) < 1e-9, 'the spear never rotates');
    maxReach = Math.max(maxReach, c.reach); minReach = Math.min(minReach, c.reach);
  }
  assert.ok(minReach < -1 && maxReach > 10, 'draws back, then drives forward');
  const hammer = (u) => sampleHeroClip('smash', u).ch;
  const lifted = Array.from({ length: 14 }, (_, i) => hammer(0.2 + i * 0.01).sword);
  assert.ok(lifted.every((s) => s < -0.9) && hammer(0.6).sword > 1.8, 'a long lift, held, then the slam');
  // The round body keeps its mass over the stance (sampleHeroClip scales
  // squash by 0.14), so landing shows as a small give, not a big squash.
  assert.ok(hammer(0.56).squash > 0.015 && hammer(0.56).squash > hammer(0.4).squash, 'the body gives as it lands');
});

test('a life-skill strike lands on the game tick that pays out', async () => {
  const { Game } = await import('../src/game/game.js');
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  const g = new Game(); g.start();
  const p = g.player;
  const tree = g.world.objects.find((o) => o.def.type === 'tree');
  p.x = tree.x + 1; p.y = tree.y; p.stopNow();
  p.setAction({ type: 'woodcut', obj: tree });
  g.tickAcc = 0;   // the instant the tick resolves (and the logs arrive)
  const f = heroAnimFrame(g, 10000);
  assert.equal(f.id, 'woodcut');
  assert.equal(f.kind, 'skill');
  assert.equal(f.tool, 'bronze_axe');
  assert.ok(Math.abs(f.u - HERO_CLIPS.woodcut.beat) < 1e-9, 'the clip is at its beat on the tick');
  assert.equal(p.faceX, -1, 'the hero turns to face the tree on their left');
  // Walking away blends out over a short window rather than snapping.
  p.clearAction();
  p.setPath([{ x: p.x + 1, y: p.y }]); p.moving = true;
  heroAnimFrame(g, 10016);   // the blend starts from the pose on screen
  const mid = heroAnimFrame(g, 10016 + CLIP_BLEND_MS / 2);
  assert.ok(mid.ch.mix > 0.05 && mid.ch.mix < 0.95, 'tool arms fade out across the blend');
  assert.equal(mid.tool, 'bronze_axe', 'the axe fades with the hands');
  const end = heroAnimFrame(g, 10016 + CLIP_BLEND_MS * 2);
  assert.ok(end.ch.mix < 1e-9, 'the arms are gone after it');
  assert.equal(end.tool, null);
});

test('work strokes accelerate smoothly from a wind-up and reach the same contact key', () => {
  for (const id of ['woodcut', 'mine', 'farm_harvest']) {
    const clip = HERO_CLIPS[id], hand = clip.tracks.hand;
    const strike = hand.findIndex(([u]) => u === clip.beat);
    const [at, angle] = hand[strike], [liftEnd] = hand[strike - 1];
    const lifted = sampleHeroClip(id, liftEnd).ch;
    const following = sampleHeroClip(id, liftEnd + (at - liftEnd) * .03).ch;
    const contact = sampleHeroClip(id, at).ch;
    assert.ok(Math.abs(following.hand - lifted.hand) < Math.abs(contact.hand - lifted.hand) * .01,
      `${id} accelerates through the first few milliseconds`);
    assert.ok(Math.abs(contact.hand - angle) < 1e-9, `${id} reaches its authored contact angle`);
  }
  assert.equal(sampleHeroClip('mine', HERO_CLIPS.mine.beat).ch.impact, 1, 'the impact spark still fires on the mining tick');
});

function actingHero(action) {
  const player = { x: 10, y: 10, faceX: 1, isMoving: false, action, swingProgress: () => -1,
    noteFacing() { this.faceX = this.facing.dx; } };
  return { player, bus: new EventBus(), attackInterval: () => 1 };
}

test('approaching a gathering node raises the tool before paying out, then leaves work sparks on that beat', () => {
  const game = actingHero({ type: 'woodcut', obj: { x: 11, y: 10 } });
  const particles = [];
  game._pushParticle = (particle) => particles.push(particle);
  game.player.isMoving = true;
  assert.equal(heroAnimFrame(game, 1000).id, 'walk');
  game.player.isMoving = false;
  game.tickAcc = 420;
  const start = heroAnimFrame(game, 1016);
  assert.equal(start.id, 'woodcut');
  assert.equal(start.u, 0);
  assert.equal(start.tool, 'bronze_axe');
  game.tickAcc = 510;
  assert.equal(heroAnimFrame(game, 1106).u, HERO_CLIPS.woodcut.beat / 2);
  game.tickAcc = 0;
  game.bus.emit('xp', { skill: 'woodcutting' });
  const contact = heroAnimFrame(game, 1196);
  assert.equal(contact.u, HERO_CLIPS.woodcut.beat);
  assert.equal(contact.ch.impact, 1);
  assert.ok(particles.length && particles.every((particle) => particle._showAt === 0));
});

test('timed work begins on arrival, stops at the last pose, and starts afresh for the next job', () => {
  const obj = { x: 11, y: 10 };
  const game = actingHero({ type: 'recipe', skill: 'pottery', recipe: { inputs: [['clay', 1]] }, obj });
  assert.equal(heroAnimFrame(game, 14517).u, 0, 'a pot does not start in the middle of the wall clock');
  assert.equal(heroAnimFrame(game, 14997).u, 0.5);
  assert.equal(heroAnimFrame(game, 16200).u, 1, 'a one-off pot does not wrap back to the wind-up');
  game.player.action = { type: 'songbird', t: 2, obj };
  assert.equal(heroAnimFrame(game, 16233).u, 0);
  assert.equal(heroAnimFrame(game, 17733).u, 0.5);
  assert.equal(heroAnimFrame(game, 19233).u, 0, 'a sustained listening pose can repeat');
  game.player.isMoving = true;
  assert.equal(heroAnimFrame(game, 19600).id, 'walk');
  game.player.isMoving = false;
  assert.equal(heroAnimFrame(game, 20100).u, 0, 'coming back into range starts the pose again');
});

test('gathering keeps the tool visible and a real attack still takes over immediately', () => {
  const game = actingHero({ type: 'woodcut', obj: { x: 11, y: 10 } });
  game.player.swingProgress = () => 0;
  assert.equal(heroAnimFrame(game, 1000).id, 'woodcut');
  const target = { alive: true };
  game.player.action = { type: 'attack', npc: target };
  game.player.target = target;
  assert.equal(heroAnimFrame(game, 1016).kind, 'combat');
});

test('instant work draws the reported prop and faces its target for one pose', () => {
  const game = actingHero(null);
  heroAnimFrame(game, 0);
  game.bus.emit('skillpose', { id: 'farm_plant', prop: 'durian_seed', target: { x: 9, y: 10 } });
  const pose = heroAnimFrame(game, 16);
  assert.equal(pose.id, 'farm_plant');
  assert.equal(pose.tool, 'durian_seed');
  assert.equal(game.player.faceX, -1);
  assert.equal(heroAnimFrame(game, 700).tool, null, 'the planted seed is left in the soil');
  assert.equal(heroAnimFrame(game, 1000).id, 'idle');
  assert.equal(sampleHeroClip('farm_harvest', 0.5, { tool: 'durian' }).tool, null);
  assert.equal(sampleHeroClip('farm_harvest', 0.8, { tool: 'durian' }).tool, 'durian');
  assert.equal(sampleHeroClip('offer', 0.8, { tool: 'bones' }).tool, null);
});

test('a tree that falls before the first work frame still shows the axe stroke', async () => {
  const { Game } = await import('../src/game/game.js');
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  const game = new Game(); game.start();
  const tree = game.world.objects.find((obj) => obj.def.type === 'tree' && obj.def.level === 1 && obj.def.depleteChance > 0);
  const p = game.player;
  p.stopNow(); p.x = p.tx = tree.x + 1; p.y = p.ty = tree.y;
  tree.logsLeft = 1;
  heroAnimFrame(game, 0);
  game.bus.on('xp', () => game.bus.emit('levelup'));
  game.defaultObjectAction(tree);
  game.resolvePlayerAction();
  assert.equal(tree.depleted, true);
  assert.equal(p.action, null);
  assert.equal(heroAnimFrame(game, 16).tool, 'bronze_axe');
});

test('a completed batch can play even when its action was resolved between frames', () => {
  const game = actingHero(null);
  const action = { type: 'cook', rawId: 'raw_trout', obj: { x: 11, y: 10 } };
  heroAnimFrame(game, 0);
  game.bus.emit('skillpose', { action });
  const initial = heroAnimFrame(game, 16);
  assert.equal(initial.id, 'cook');
  assert.equal(initial.tool, 'raw_trout');
  assert.equal(initial.u, 0);
  assert.equal(heroAnimFrame(game, 16 + HERO_CLIPS.cook.dur + 1).id, 'idle');
});

test('construction shows the real material or tool at each station', () => {
  const obj = { x: 11, y: 10, def: { type: 'homebench' } };
  const recipe = (result) => CONSTRUCT.find((r) => r.result === result);
  const action = { type: 'recipe', skill: 'construction', recipe: recipe('plank'), obj };
  const game = actingHero(action);
  for (const [i, [result, clip, prop]] of [['plank', 'saw', 'logs'], ['wooden_stool', 'build', 'hammer'], ['brick', 'kiln', 'clay']].entries()) {
    action.recipe = recipe(result);
    const f = heroAnimFrame(game, 1000 + i * 600);
    assert.equal(f.id, clip);
    assert.equal(f.tool, prop);
  }
});

test('hawkering stays idle between sales and leaves the sold dish on the counter', () => {
  const obj = { x: 11, y: 10 }, game = actingHero({ type: 'hawk', obj });
  assert.equal(heroAnimFrame(game, 0).id, 'idle');
  game.bus.emit('skillpose', { id: 'serve', prop: 'chicken_rice', target: obj });
  const pose = heroAnimFrame(game, 16);
  assert.equal(pose.id, 'serve');
  assert.equal(pose.tool, 'chicken_rice');
  const handedOver = heroAnimFrame(game, 600);
  assert.equal(handedOver.id, 'serve');
  assert.equal(handedOver.tool, null);
  assert.equal(heroAnimFrame(game, 1000).id, 'idle');
});

test('workshops use their own movements and the materials they work with', () => {
  const cases = [
    ['pottery', 'throw_pot', { inputs: [['clay', 1]] }, 'clay'],
    ['tea_blending', 'blend_tea', { inputs: [['wild_mint', 2], ['terracotta_teacup', 1]] }, 'terracotta_teacup'],
    ['papermaking', 'press_paper', { result: 'reed_paper', inputs: [['paper_reed', 2]] }, 'reed_paper'],
    ['enchanting', 'weave_glyph', { inputs: [['air_rune', 1]] }, 'air_rune'],
    ['tinkering', 'tune_gear', { inputs: [['bronze_bar', 1]] }, 'bronze_bar'],
    ['wau', 'wau_frame', { inputs: [['logs', 2], ['feather', 4]], tool: 'knife' }, 'knife'],
  ];
  const game = actingHero(null), target = { x: 11, y: 10 };
  heroAnimFrame(game, 0);
  const motions = new Set();
  for (const [i, [skill, id, recipe, prop]] of cases.entries()) {
    const action = { type: 'recipe', skill, recipe, obj: target }, now = (i + 1) * 1500;
    assert.equal(actionPropId(game, action), prop);
    game.bus.emit('skillpose', { action, target });
    assert.equal(heroAnimFrame(game, now).id, id);
    const later = heroAnimFrame(game, now + HERO_CLIPS[id].dur * .85);
    assert.equal(later.tool, prop);
    motions.add(JSON.stringify(sampleHeroClip(id, HERO_CLIPS[id].beat).ch));
  }
  assert.equal(motions.size, cases.length);
  const structuredTea = { type: 'recipe', skill: 'tea_blending', recipe: {
    inputs: [{ id: 'wild_mint', qty: 2 }, { id: 'terracotta_teacup', qty: 1 }],
  } };
  assert.equal(actionPropId(game, structuredTea), 'terracotta_teacup');
});

test('tending clips run once and show the smoker before the frame lift', () => {
  const target = { x: 11, y: 10 }, action = { type: 'hive', obj: target }, game = actingHero(action);
  assert.equal(heroAnimFrame(game, 0).id, 'idle');
  action.mode = 'harvest';
  game.bus.emit('skillpose', { action, duringWork: true, prop: 'bee_smoker', target });
  assert.equal(heroAnimFrame(game, 20).id, 'hive_smoke');
  assert.equal(heroAnimFrame(game, 500).tool, 'bee_smoker');
  assert.equal(heroAnimFrame(game, 1250).tool, null);
  assert.equal(heroAnimFrame(game, 2200).id, 'idle');
  assert.equal(actionClipId({ type: 'pen', mode: 'feed' }), 'pen_feed');
  assert.equal(actionClipId({ type: 'pen', mode: 'collect' }), 'pen_collect');
  assert.equal(actionClipId({ type: 'orchid', job: 'cross' }), 'orchid_cross');
});

test('foraging contacts on the gathering tick and keeps a gentler pose in Reduce motion', () => {
  const patch = { x: 11, y: 10, def: { gives: 'wild_mint' } };
  const a = { type: 'forage', obj: patch };
  const regular = heroAnimFrame(actingHero(a), 50);
  const quietGame = actingHero(a);
  quietGame.reduceMotion = true;
  const quiet = heroAnimFrame(quietGame, 50);
  assert.equal(regular.u, HERO_CLIPS.forage.beat);
  assert.equal(quiet.u, regular.u);
  assert.equal(quiet.tool, 'wild_mint');
  assert.ok(Math.abs(quiet.ch.bx) < Math.abs(regular.ch.bx));
  assert.ok(quiet.ch.hand < regular.ch.hand);
});

test('Community Gardening keeps picking leaves distinct from planting in soil', () => {
  const garden = { type: 'garden', obj: { x: 11, y: 10, def: OBJECTS.coffee_garden } };
  const game = actingHero(garden), particles = [];
  game._pushParticle = (p) => particles.push(p);
  const frame = heroAnimFrame(game, 50);
  assert.equal(frame.id, 'forage');
  assert.equal(frame.tool, 'coffee_cherries');
  game.bus.emit('xp', { skill: 'farming', amount: 1 });
  assert.ok(particles.some((p) => p.color === '#7ad08a'));
  particles.length = 0;
  game.player.action = { type: 'farm', obj: { x: 11, y: 10 }, seed: 'chilli_seed' };
  assert.equal(actionClipId(game.player.action), 'farm_plant');
  game.bus.emit('xp', { skill: 'farming', amount: 1 });
  assert.ok(particles.some((p) => p.color === '#8a5a2b'));
});

test('flight strings follow the launch hand and only a caught gust changes the gesture', () => {
  const target = { x: 11, y: 10 }, action = { type: 'wau', t: 0, kite: 'wau_kucing', obj: target }, game = actingHero(action);
  assert.equal(heroAnimFrame(game, 0).id, 'idle');
  game.bus.emit('skillpose', { id: 'wau_launch', action, duringWork: true, prop: action.kite });
  action.t = 1;
  const start = heroAnimFrame(game, 20);
  assert.equal(start.id, 'wau_launch');
  const c = stubCtx();
  c.getTransform = () => ({ a: 2, b: 0, c: 0, d: 2, e: 5, f: 9 });
  assert.equal(kiteHand(game, c).lift, 0);
  const launch = heroAnimFrame(game, 540);
  assert.equal(launch.tool, null);
  drawPictureTool(c, launch);
  const hand = kiteHand(game, c);
  assert.ok(hand.lift > 0 && hand.lift < 1);
  assert.ok(hand.grip.every(Number.isFinite));
  game.bus.emit('wau', 'gustin');
  assert.equal(heroAnimFrame(game, 1000).id, 'wau_fly');
  game.bus.emit('wau', 'gust');
  assert.equal(heroAnimFrame(game, 1016).id, 'wau_tug');
  assert.equal(heroAnimFrame(game, 2000).id, 'wau_fly');
});

test('the songbird trainer listens and whistles on a successful answer', () => {
  const action = { type: 'songbird', t: 0, obj: { x: 11, y: 10 } }, game = actingHero(action);
  assert.equal(heroAnimFrame(game, 0).id, 'idle');
  action.t = 1;
  assert.equal(heroAnimFrame(game, 16).id, 'bird_listen');
  game.bus.emit('songbirds', 'pause');
  assert.equal(heroAnimFrame(game, 2400).id, 'bird_listen');
  game.bus.emit('songbirds', 'answer');
  assert.equal(heroAnimFrame(game, 2416).id, 'bird_whistle');
  assert.equal(heroAnimFrame(game, 3250).id, 'bird_listen');
});

test('theft plays one reach per success and leaves the hero idle while waiting for stock', () => {
  for (const [type, id] of [['thieve', 'pickpocket'], ['stall', 'stall']]) {
    const target = { x: 9, y: 10, depleted: false };
    const game = actingHero({ type, obj: target });
    const particles = [];
    game._pushParticle = p => particles.push(p);
    const clip = HERO_CLIPS[id];
    assert.equal(heroAnimFrame(game, 0).id, 'idle', 'waiting for the result');
    game.bus.emit('xp', { skill: 'thieving', amount: 10 });
    assert.equal(particles.length, 0, 'no world spark before the hand reaches');
    game.bus.emit('skillpose', { id, target });
    target.depleted = true;
    const start = heroAnimFrame(game, 16);
    assert.equal(start.id, id);
    assert.equal(start.ch.impact, 0);
    assert.equal(game.player.faceX, -1);
    const contact = heroAnimFrame(game, 16 + clip.dur * clip.beat);
    assert.ok(contact.ch.hand > start.ch.hand && contact.ch.impact > .8, 'reach and glint coincide');
    assert.equal(contact.ch.liftB, 0);
    assert.equal(heroAnimFrame(game, 16 + clip.dur - 10).ch.impact, 0);
    const settling = heroAnimFrame(game, 16 + clip.dur);
    assert.equal(settling.id, 'idle');
    assert.ok(settling.theft, 'the arms can stay aligned while returning to guard');
    assert.equal(heroAnimFrame(game, 1000).theft, false);
    target.depleted = false;
    assert.equal(heroAnimFrame(game, 1500).id, 'idle', 'restocking is not a success cue');
    game.bus.emit('skillpose', { id, target });
    assert.equal(heroAnimFrame(game, 1516).u, 0, 'the next success starts a fresh reach');
    game.player.isMoving = true;
    assert.equal(heroAnimFrame(game, 1532).id, 'walk');
  }
});

test('diving switches to breathing at the surface and returns to reef work', () => {
  const action = { type: 'dive', obj: { x: 11, y: 10 } };
  const game = actingHero(action);
  assert.equal(heroAnimFrame(game, 1000).id, 'dive');
  action.surface = 2;
  assert.equal(heroAnimFrame(game, 1600).id, 'dive_surface');
  action.surface = 0;
  assert.equal(heroAnimFrame(game, 2800).id, 'dive');
});

test('a beat throws a few world particles, and none in low graphics', async () => {
  const { Game } = await import('../src/game/game.js');
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  const g = new Game(); g.start();
  heroAnimFrame(g, 0);   // starts listening
  const rock = g.world.objects.find((o) => o.def.type === 'rock');
  g.player.setAction({ type: 'mine', obj: rock });
  const n = g.particles.length;
  g.bus.emit('xp', { skill: 'mining', amount: 10 });
  assert.ok(g.particles.length > n, 'chips and sparks fly');
  g.lowFx = true;
  const m = g.particles.length;
  g.bus.emit('xp', { skill: 'mining', amount: 10 });
  assert.equal(g.particles.length, m, 'low graphics skips the extras');
});

test('restarting a swing blends from the pose on screen', () => {
  const st = { id: null, u: 0, t0: 0, from: null, out: null };
  blendHeroFrame(st, sampleHeroClip('smash', 0.6), 0);
  const restarted = blendHeroFrame(st, sampleHeroClip('smash', 0.02), 16);
  assert.ok(Math.abs(restarted.ch.sword - sampleHeroClip('smash', 0.6).ch.sword) < 0.5, 'no jump back to rest in one frame');
});

function stubCtx() {
  const grad = { addColorStop() {} };
  const noop = () => {};
  const stack = [];
  const ctx = {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, globalCompositeOperation: 'source-over', lineCap: '', lineJoin: '',
    save() { stack.push(ctx.globalAlpha); }, restore() { ctx.globalAlpha = stack.pop(); }, translate: noop, scale: noop, rotate: noop, setLineDash: noop,
    beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, arc: noop, ellipse: noop, rect: noop, clip: noop, quadraticCurveTo: noop,
    fill: noop, stroke: noop, fillRect: noop, drawImage(img) { if (!img) throw new Error('drawImage without an image'); ctx.images++; },
    createRadialGradient: () => grad, createLinearGradient: () => grad, images: 0,
    get depth() { return stack.length; },
  };
  return ctx;
}

test('drawing every class in every clip works, rigs and pictures alike', () => {
  const previous = globalThis.Image;
  // Every picture "loads" at once, so the rigs, tools and portraits all draw.
  globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 100; this.naturalHeight = 100; } };
  try {
    const ctx = stubCtx();
    const clipIds = Object.keys(HERO_CLIPS);
    const tools = { batik_print: 'batik_stamp', batik_draw: 'batik_canting', batik_dip: 'batik_cloth',
      photo_frame: 'basic_camera_rig', photo_snap: 'grand_camera_rig' };
    for (const { id: jobClass } of CLASSES) {
      for (const id of clipIds) {
        for (const u of [0, 0.3, 0.55, 0.72, 0.95]) {
          const anim = sampleHeroClip(id, u, { tool: HERO_CLIPS[id].hands ? tools[id] || 'bronze_axe' : null, jobClass });
          const before = ctx.images;
          drawPlayer(ctx, 50, 50, { time: 1000, entity: {}, jobClass, hasWeapon: true, weaponType: 'melee', swingK: anim.kind === 'combat' ? u : -1,
            anim, gait: { phase: 0.5, move: 0, run: false, turn: 0 }, facing: { dx: 1, dy: 0 } });
          assert.ok(ctx.images > before, `${jobClass}/${id} drew`);
          assert.equal(ctx.depth, 0, `${jobClass}/${id}: save/restore balanced`);
          assert.equal(ctx.globalAlpha, 1, `${jobClass}/${id}: opacity restored`);
        }
      }
    }
    // A class without a rig (single painted picture) bobs and holds its tool.
    for (const id of clipIds) {
      drawPlayer(ctx, 50, 50, { time: 0, entity: {}, jobClass: 'nobody', hasWeapon: true, weaponType: 'magic', anim: sampleHeroClip(id, 0.5, { tool: tools[id] || 'harpoon' }) });
      assert.equal(ctx.depth, 0);
    }
  } finally { if (previous === undefined) delete globalThis.Image; else globalThis.Image = previous; }
});

// ---------------- Dual wielding and two-handed grips ----------------
const peakAt = (id, ch) => {
  let best = 0, at = -1;
  for (let i = 0; i <= 200; i++) { const v = Math.abs(sampleHeroClip(id, i / 200).ch[ch]); if (v > best) { best = v; at = i / 200; } }
  return { best, at };
};

test('every dual-wield kind has two dual clips, played in turn', () => {
  const kinds = new Set(Object.keys(ITEMS).map((id) => dualType(id, 'corsair')).filter(Boolean));
  assert.deepEqual([...kinds].sort(), Object.keys(DUAL_CLIPS).sort(), 'each kind of weapon that pairs has its own clips');
  for (const kind of kinds) {
    const [a, b] = [weaponClipId(kind, true, 0), weaponClipId(kind, true, 1)];
    assert.ok(HERO_CLIPS[a] && HERO_CLIPS[b] && a !== b, `${kind}: two variants (${a}, ${b})`);
    assert.equal(weaponClipId(kind, true, 2), a, `${kind}: the variants alternate`);
    assert.notEqual(weaponClipId(kind, false), a, `${kind}: a single weapon strikes with one hand`);
  }
});

test('every dual clip strikes with both hands, the off hand landing second', () => {
  for (const [kind, ids] of Object.entries(DUAL_CLIPS)) {
    for (const id of ids) {
      // Guns fire in turn (release is the front gun, kick2 the back one); blades
      // swing the weapon arm (sword) and the back arm, each lunging out on its strike.
      const [main, off] = kind === 'pistol' ? ['release', 'kick2'] : ['strike', 'strike2'];
      assert.ok(peakAt(id, main).best > 0.9, `${id}: the main hand strikes`);
      assert.ok(peakAt(id, off).best > 0.9, `${id}: the off hand strikes`);
      if (kind !== 'pistol') {
        assert.ok(peakAt(id, 'back').best > 1.2, `${id}: the back arm swings through`);
        assert.ok(peakAt(id, 'reach2').best > 2, `${id}: the off hand lunges forward`);
        assert.ok(HERO_CLIPS[id].trail && HERO_CLIPS[id].trail2, `${id}: each blade leaves its swoosh`);
      }
    }
    // The first clip of each pair is main hand then off hand (the order the game deals the hits).
    const [main, off] = kind === 'pistol' ? ['release', 'kick2'] : ['strike', 'strike2'];
    assert.ok(peakAt(ids[0], off).at > peakAt(ids[0], main).at, `${ids[0]}: the off-hand blow lands second`);
  }
  // Claws are a pair too: the back paw has its own strike in the flurry.
  assert.ok(peakAt('flurry', 'strike2').best > 0.9 && peakAt('flurry', 'strike').best > 0.9);
});

test('melee sparks meet the striking hand’s trail on each contact frame', () => {
  const marks = (id, u, opts) => {
    const ctx = stubCtx(), sparks = [], tips = [];
    let path = [];
    ctx.beginPath = () => { path = []; };
    ctx.lineTo = (x, y) => path.push([x, y]);
    ctx.arc = (x, y, r, start, end) => {
      for (const a of [start, end]) tips.push([x + r * Math.cos(a), y + r * Math.sin(a)]);
    };
    ctx.stroke = () => { if (path.length < 8) tips.push(...path); };
    ctx.fill = () => {
      // The bottom and right points give the star's centre at any size.
      if (path.length === 8) sparks.push([path[2][0], path[0][1]]);
    };
    drawWeaponTrail(ctx, sampleHeroClip(id, u, opts));
    return { sparks, tips };
  };
  // Since #1195 the trail is a short taper behind the moving tip, so a still
  // frame draws no arc to compare with. The spark must sit on the trail's
  // contact point instead: its marked spark, the end of a thrust's line, or
  // three quarters along a cut (a short follow-through after contact).
  const contact = (tr) => {
    if (tr.spark) return tr.spark;
    if (tr.kind === 'arc') {
      const a = tr.a0 + (tr.a1 - tr.a0) * 0.75;
      return [tr.cx + Math.cos(a) * tr.r, tr.cy + Math.sin(a) * tr.r];
    }
    if (tr.kind === 'claw') return [tr.x, tr.y];
    const p = tr.kind === 'line' ? 1 : 0.75;
    return [tr.x0 + (tr.x1 - tr.x0) * p, tr.kind === 'line' ? tr.y : tr.y0 + (tr.y1 - tr.y0) * p];
  };
  for (const id of ['slash', 'thrust', 'stab_dual', 'scim_dual', 'scim_dual_b', 'fist_dual', 'fist_dual_b', 'punch', 'flurry']) {
    let previous;
    for (const hit of HERO_CLIPS[id].hits) {
      const { sparks } = marks(id, hit);
      assert.equal(sparks.length, 1, id);
      const [x, y] = sparks[0];
      const f = sampleHeroClip(id, hit);
      const ends = [f.trail, f.trail2].filter(Boolean).map(contact);
      assert.ok(ends.some(([tx, ty]) => Math.hypot(x - tx, y - ty) < 1e-6), `${id}: spark at ${x},${y} sits on a trail`);
      assert.notDeepEqual(sparks[0], previous, id);
      assert.equal(marks(id, hit - .005).sparks.length, 0, id);
      previous = sparks[0];
    }
  }
  assert.deepEqual(marks('smash', HERO_CLIPS.smash.hits[0]).sparks, [HERO_CLIPS.smash.trail.spark]);
  const [cut, jab] = HERO_CLIPS.cross_dual.hits;
  const first = marks('cross_dual', cut).sparks;
  assert.equal(first.length, 1);
  assert.deepEqual(marks('cross_dual', jab).sparks, [...first, [42, -7]]);
  // Calm mode (reduced motion) draws no trail or spark at all since #1194.
  assert.deepEqual(marks('cross_dual', jab, { calm: true }), { sparks: [], tips: [] });
  assert.deepEqual(marks('cross_dual', jab, { low: true }), { sparks: [], tips: [] });
});

test('a dual wielder alternates clips from one attack to the next', () => {
  let sk = -1;
  const game = {
    player: { swingProgress: () => sk, isMoving: false, animMove: 0, action: null },
    equipment: { get: (slot) => (slot === 'weapon' || slot === 'shield' ? 'iron_scimitar' : null), isDualWielding: () => true },
    jobClass: 'corsair',
  };
  const seen = [];
  let t = 1000;
  // Attacks at a fighting pace: each comes after the last one's blows have landed.
  // (Since #873 an attack that comes before then shares the motion already under
  // way, so very fast attacks don't restart the wind-up before the weapon arrives.)
  for (let swing = 0; swing < 4; swing++) {
    for (const k of [0, 0.3, 0.6, 0.9]) { sk = k; const f = heroAnimFrame(game, (t += 16)); if (k === 0.3) seen.push(f.id); }
    sk = -1; heroAnimFrame(game, (t += 400));
  }
  assert.deepEqual(seen, ['scim_dual', 'scim_dual_b', 'scim_dual', 'scim_dual_b']);
  const idle = heroAnimFrame(game, (t += 500));
  assert.equal(idle.offhand, 'iron_scimitar', 'the off-hand weapon is known between attacks too (drawn at rest)');
  assert.equal(idle.weapon, 'scimitar');
});

test('blended dual-pistol frames share the current clip’s hit times in hand order', () => {
  let progress = -1;
  const game = {
    player: { swingProgress: () => progress, swingDur: 180 },
    equipment: { get: () => 'iron_pistol', isDualWielding: () => true },
    jobClass: 'pistoler',
  };
  heroAnimFrame(game, 0);
  progress = 0;
  const mainFirst = heroAnimFrame(game, 20);
  assert.equal(mainFirst.hits, HERO_CLIPS.pistols.hits);
  assert.ok(mainFirst.hits[0] < mainFirst.hits[1]);
  progress = 0.8;
  heroAnimFrame(game, 164);
  progress = 0;
  const offFirst = heroAnimFrame(game, 210);
  assert.equal(offFirst.hits, HERO_CLIPS.pistols_b.hits);
  assert.ok(offFirst.hits[1] < offFirst.hits[0]);
  assert.ok(Object.isFrozen(offFirst.hits));
});

test('two-handed weapons bring the far mitten to the stock throughout the strike', () => {
  const previous = globalThis.Image;
  globalThis.Image = class { complete = true; naturalWidth = 100; naturalHeight = 100; };
  try {
    const mittenGap = (jobClass, weapon, weaponId, u) => {
      const ctx = stubCtx(), mittens = [];
      ctx.ellipse = (x, y, rx, ry) => { if (rx === 3.25 && ry === 2.85) mittens.push([x, y]); };
      const anim = sampleHeroClip(weaponClipId(weapon), u, { jobClass, weapon, low: true });
      drawPlayer(ctx, 50, 50, { time: 1000, jobClass, weaponId, weaponType: 'melee', swingK: u, anim, low: true,
        facing: { dx: 1, dy: 0 } });
      assert.equal(mittens.length, 2);
      return Math.hypot(mittens[0][0] - mittens[1][0], mittens[0][1] - mittens[1][1]);
    };
    for (const [jobClass, weapon, span] of [['samurai', 'katana', 6.4], ['juggernaut', 'warhammer', 7.5], ['gladiator', '2h_sword', 6.4], ['halberdier', 'halberd', 9]]) {
      for (const u of [0, 0.5, 0.7]) assert.ok(Math.abs(mittenGap(jobClass, weapon, starterWeapon(jobClass), u) - span) < 1e-9, `${jobClass} at ${u}`);
    }
    assert.ok(mittenGap('paladin', 'mace', 'bronze_mace', 0.5) > 10);
  } finally { if (previous === undefined) delete globalThis.Image; else globalThis.Image = previous; }
});

test('both dual-wield rhythms turn the second weapon towards the foe at its own release', () => {
  for (const weapon of ['scimitar', 'shuriken']) {
    for (const variant of [0, 1]) {
      const id = weaponClipId(weapon, true, variant);
      const hit = HERO_CLIPS[id].hits[1];
      const grip = (u) => heldMotion(`bronze_${weapon}`, { anim: sampleHeroClip(id, u, { weapon }) }, 'off');
      const guard = grip(0), contact = grip(hit), recovery = grip(1);
      assert.equal(guard.facing, -1);
      assert.equal(contact.facing, 1);
      assert.ok(Math.sin(contact.turn) * contact.length > 8, `${id}: the second hand crosses the body's centre`);
      assert.deepEqual(recovery, guard);
    }
  }
});

test('carbine support and fieldwork prop anchors stay on the matching painted grips', () => {
  const motion = { angle: 0 };
  const [x, y] = supportPoint('bronze_service_carbine', 0, 0, motion);
  assert.ok(x > 6 && y < 0, 'the support hand rests underneath the foregrip ahead of the trigger');
  const carbine = 'sig_sergeant_ketam_ns_regular', hose = 'sig_datin_berang_firefighter';
  assert.deepEqual(supportPoint(fieldGearId(carbine), 0, 0, motion), supportPoint(carbine, 0, 0, motion));
  assert.deepEqual(hoseNozzlePoint(fieldGearId(hose), 0, 0, .2), hoseNozzlePoint(hose, 0, 0, .2));
});

test('the Tailor and Tuition Teacher release from the painted mascot’s free hand', () => {
  for (const weapon of ['thread_spool', 'workbook']) {
    const id = weaponClipId(weapon), professionHand = {};
    const anim = sampleHeroClip(id, HERO_CLIPS[id].hits[0], { weapon });
    anim.attackSerial = 16;
    const ctx = stubCtx(), mittens = [];
    ctx.getTransform = () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
    ctx.ellipse = (x, y) => mittens.push([x, y]);
    drawEquippedArms(ctx, { anim, weaponId: `bronze_${weapon}`, mascot: true, professionHand }, 4, -10, -4, -10);
    assert.equal(professionHand.serial, anim.attackSerial);
    assert.equal(mittens.length, 2);
    // The free hand is the mitten nearer the back shoulder at (-4, -10).
    const free = mittens.reduce((a, b) => (Math.hypot(b[0] + 4, b[1] + 10) < Math.hypot(a[0] + 4, a[1] + 10) ? b : a));
    assert.deepEqual([professionHand.x, professionHand.y], free);
  }
});

test('drawing every class in every attack clip, dual wielding or not, works', () => {
  const previous = globalThis.Image;
  globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 100; this.naturalHeight = 100; } };
  try {
    const ctx = stubCtx();
    const attacks = [...new Set([...Object.values(WEAPON_CLIP), ...Object.values(DUAL_CLIPS).flat(), 'punch'])];
    for (const { id: jobClass, weapon, style } of CLASSES) {
      for (const id of attacks) {
        for (const dual of [false, true]) {
          for (const u of [0, 0.25, 0.5, 0.62, 0.8, 1]) {
            for (const low of [false, true]) {
              const anim = sampleHeroClip(id, u, { kind: 'combat', jobClass, low, weapon, offhand: dual ? 'iron_dagger' : null });
              drawPlayer(ctx, 50, 50, { time: 1000, entity: {}, jobClass, hasWeapon: true, weaponType: style, swingK: u, anim, dualWield: dual,
                gait: { phase: 0.3, move: 0.5, run: false, turn: 0 }, facing: { dx: 1, dy: 0 } });
              assert.equal(ctx.depth, 0, `${jobClass}/${id}: save/restore balanced`);
              assert.equal(ctx.globalAlpha, 1, `${jobClass}/${id}: opacity restored`);
            }
          }
        }
      }
    }
  } finally { if (previous === undefined) delete globalThis.Image; else globalThis.Image = previous; }
});

// ---------------- Fishing: cast, wait, haul ----------------
test('every fishing spot\'s tool has its cast, wait and haul clips', () => {
  const tools = new Set(Object.values(OBJECTS).filter((o) => o.type === 'fishing').map((o) => o.tool || 'net'));
  for (const tool of tools) {
    const P = FISHING[tool];
    assert.ok(P, `${tool} is animated`);
    assert.equal(actionClipId({ type: 'fish', obj: { def: { tool } } }), P.wait, `${tool}: the action's clip is its wait`);
    for (const part of ['cast', 'wait', 'haul']) {
      if (part === 'cast' && P.cast === null) continue;   // the harpoon is simply raised and aimed
      const clip = HERO_CLIPS[P[part]];
      assert.ok(clip && clip.hands, `${tool}/${part}: ${P[part]}`);
      assert.equal(clip.loop, part === 'wait', `${tool}/${part}: only the wait loops`);
      assert.ok(typeof clip.dur === 'number' && clip.dur >= 500, `${tool}/${part}: long enough to read`);
    }
    // The parts join without a jump: the wait starts where the cast ends and the haul starts and ends.
    const a = (id, u) => sampleHeroClip(id, u).ch;
    for (const ch of ['hand', 'off', 'prop', 'lean', 'crouch']) {
      assert.ok(Math.abs(a(P.wait, 0)[ch] - a(P.haul, 0)[ch]) < 0.05, `${tool}/${ch}: wait -> haul`);
      const next = P.cast || P.wait;
      assert.ok(Math.abs(a(P.haul, 1)[ch] - a(next, 0)[ch]) < 0.05, `${tool}/${ch}: haul -> ${P.cast ? 'cast' : 'wait'}`);
      if (P.cast) assert.ok(Math.abs(a(P.cast, 1)[ch] - a(P.wait, 0)[ch]) < 0.05, `${tool}/${ch}: cast -> wait`);
    }
  }
  // The rod bows under the fish and strikes up.
  assert.ok(sampleHeroClip('fish_rod_reel', 0.26).ch.bend > 0.8, 'the rod bends on the strike');
});

test('fishing line, bobber, net, pot and harpoon draw for every part, headless or not', () => {
  const previous = globalThis.Image;
  globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 100; this.naturalHeight = 100; } };
  try {
    for (const withTransform of [false, true]) {
      const ctx = stubCtx();
      // A real canvas reports its transform, so the line meets the rod tip exactly.
      if (withTransform) ctx.getTransform = () => ({ a: 2, b: 0, c: 0, d: 2, e: 10, f: 20 });
      for (const [tool, P] of Object.entries(FISHING)) {
        for (const phase of ['cast', 'wait', 'haul']) {
          const clipId = phase === 'cast' ? P.cast || P.wait : P[phase];
          for (let i = 0; i <= 20; i++) {
            for (const low of [false, true]) {
              for (const jobClass of ['swordsman', 'archer', 'nobody']) {
                const k = i / 20;
                const anim = attachFishing(sampleHeroClip(clipId, k, { tool: 'harpoon', jobClass, low }),
                  { tool, phase, k, t: i * 97, tx: -32, ty: 0, id: i % 2 ? 'raw_pike' : null, n: i });
                drawPlayer(ctx, 50, 50, { time: 1000, entity: {}, jobClass, hasWeapon: true, weaponType: 'melee', swingK: -1, anim,
                  gait: { phase: 0, move: 0, run: false, turn: 0 }, facing: { dx: -1, dy: 0 }, fx: -1 });
                drawFishingGear(ctx, anim, 50, 52);
                assert.equal(ctx.depth, 0, `${tool}/${phase}/${k}: save/restore balanced`);
                assert.equal(ctx.globalAlpha, 1, `${tool}/${phase}/${k}: opacity restored`);
                if (withTransform) assert.ok(anim.fish.hand && anim.fish.tip, `${jobClass}: the hand and tip are marked for the line`);
              }
            }
          }
        }
      }
      drawFishingGear(ctx, sampleHeroClip('idle', 0), 0, 0);   // not fishing: nothing to draw
    }
  } finally { if (previous === undefined) delete globalThis.Image; else globalThis.Image = previous; }
});

test('fishing tethers meet the same endpoint on either side of a cast transition', () => {
  const endpoint = (tool, k, hx = 30, hy = 52) => {
    const ctx = stubCtx(), ends = [];
    ctx.getTransform = () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
    ctx.quadraticCurveTo = (cx, cy, x, y) => ends.push([x, y]);
    const anim = attachFishing(sampleHeroClip(FISHING[tool].cast, k, { low: true }),
      { tool, phase: 'cast', k, tx: 32, ty: 0 });
    anim.fish.hand = [40, 46]; anim.fish.tip = [55, 30];
    drawFishingGear(ctx, anim, hx, hy, 30, 52);
    return ends[0];
  };
  for (const [tool, at] of [['rod', 0.47], ['net', 0.8], ['lobster_pot', 0.62]]) {
    const before = endpoint(tool, at - 1e-6), after = endpoint(tool, at);
    assert.ok(Math.hypot(after[0] - before[0], after[1] - before[1]) < 0.01, `${tool} keeps its attachment`);
  }
  assert.deepEqual(endpoint('lobster_pot', 0.42), [55, 24], 'the pot leaves from its held centre');
  assert.deepEqual(endpoint('rod', 0.9), endpoint('rod', 0.9, 43, 60), 'the water stays put if the hero is knocked');
});

test('released fishing gear follows the water while its tether follows the recoiling hand', () => {
  const draw = (tool, phase, k, flight, shift = 0, recoil = 0) => {
    const ctx = stubCtx(), points = [];
    ctx.getTransform = () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
    ctx.moveTo = (x, y) => { points.push([x, y]); };
    ctx.quadraticCurveTo = (_cx, _cy, x, y) => { points.push([x, y]); };
    const anim = attachFishing(sampleHeroClip(FISHING[tool][phase], k, { low: true }),
      { tool, phase, k, tx: 40, ty: 0, flight });
    anim.fish.hand = [40 + shift + recoil, 46];
    anim.fish.tip = [56 + shift + recoil, 30 - recoil];
    drawFishingGear(ctx, anim, 30 + shift + recoil, 52, 30 + shift, 52);
    return points;
  };
  for (const [tool, phase, release] of [['rod', 'cast', 0.47], ['net', 'cast', 0.5],
    ['lobster_pot', 'cast', 0.42], ['harpoon', 'haul', 0.3]]) {
    const flight = {};
    draw(tool, phase, release - .01, flight, 0, -2);
    draw(tool, phase, release + .01, flight, 0, 2);
    const [hand, gear] = draw(tool, phase, release + .06, flight);
    const [movedHand, movedGear] = draw(tool, phase, release + .06, flight, -13, 9);
    assert.ok(Math.abs(movedHand[0] - hand[0] + 4) < .001, `${tool} follows the hand`);
    assert.ok(Math.hypot(movedGear[0] - gear[0] + 13, movedGear[1] - gear[1]) < .001, `${tool} stays on its path`);
  }
});

test('a fishing session waits for a real catch from its own spot', () => {
  const spot = { objId: 'rod_spot', x: 11, y: 10, def: { tool: 'rod' } };
  const game = actingHero({ type: 'fish', obj: spot });
  assert.equal(heroAnimFrame(game, 1000).fish.phase, 'cast');
  assert.equal(heroAnimFrame(game, 2000).fish.phase, 'wait');
  assert.equal(heroAnimFrame(game, 7000).fish.phase, 'wait', 'elapsed time alone does not fabricate a fish');
  game.bus.emit('fishcatch', { id: 'raw_pike', objId: 'other_spot' });
  assert.equal(heroAnimFrame(game, 7016).fish.phase, 'wait');
  game.bus.emit('fishcatch', { id: 'raw_trout', objId: 'rod_spot' });
  assert.equal(heroAnimFrame(game, 7032).fish.id, 'raw_trout');
});

test('a queued fish never follows the hero to another spot of the same kind', () => {
  const first = { objId: 'rod_spot', x: 11, y: 10, def: { tool: 'rod' } };
  const second = { ...first, x: 9 };
  const action = { type: 'fish', obj: first };
  const game = actingHero(action);
  assert.equal(heroAnimFrame(game, 1000).fish.phase, 'cast');
  game.bus.emit('fishcatch', { id: 'raw_pike', objId: first.objId, action });
  game.player.action = { type: 'fish', obj: second };
  assert.equal(heroAnimFrame(game, 1200).fish.phase, 'cast');
  assert.equal(heroAnimFrame(game, 2800).fish.phase, 'wait');
  game.bus.emit('fishcatch', { id: 'raw_trout', objId: second.objId, action: game.player.action });
  assert.equal(heroAnimFrame(game, 2816).fish.id, 'raw_trout');
});

test('a catch from the game starts the haul with that very fish, then the hero casts again', async () => {
  const { Game } = await import('../src/game/game.js');
  const { resolveFish } = await import('../src/game/skilling.js');
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  const g = new Game(); g.start();
  const p = g.player;
  const spot = g.world.objects.find((o) => o.objId === 'kampong_pond');
  g.skills.addXp('fishing', 2e6);   // every fish here is in reach
  const caught = [];
  g.bus.on('fishcatch', (e) => caught.push(e.id));
  heroAnimFrame(g, 0);   // starts listening
  p.x = spot.x - 1; p.y = spot.y; p.stopNow(); p.fx = p.x; p.fy = p.y;
  const action = { type: 'fish', obj: spot };
  p.setAction(action);
  const T = 1000, castMs = HERO_CLIPS.fish_rod_cast.dur, waitMin = FISHING.rod.waitMin;
  let f = heroAnimFrame(g, T);
  assert.equal(f.id, 'fish_rod_cast'); assert.equal(f.fish.phase, 'cast'); assert.equal(f.fish.tool, 'rod');
  assert.ok(f.fish.tx > 0, 'the line goes out to the spot on the right');
  assert.ok(resolveFish(g, action));
  assert.equal(caught.length, 1, 'the game can report a catch while casting');
  f = heroAnimFrame(g, T + castMs + 50);
  assert.equal(f.fish.phase, 'wait', 'the bobber settles after the cast');
  f = heroAnimFrame(g, T + castMs + 100);
  assert.equal(f.fish.phase, 'wait', 'show the floating bobber briefly before hauling');
  const t1 = T + castMs + waitMin + 50;
  f = heroAnimFrame(g, t1);
  assert.equal(f.fish.phase, 'haul'); assert.equal(f.id, 'fish_rod_reel');
  assert.equal(f.fish.id, caught[0], 'the early catch was kept for this haul');
  assert.ok(heroAnimFrame(g, t1 + 260).ch.bend > 0.5, 'the rod bows under it');
  f = heroAnimFrame(g, t1 + HERO_CLIPS.fish_rod_reel.dur + 20);
  assert.equal(f.fish.phase, 'cast', 'then casts again');
  assert.equal(f.fish.n, 1, 'a fresh cast lands somewhere new');
  // Stopping clears the session: the next trip starts with a cast.
  p.clearAction(); heroAnimFrame(g, t1 + 3000);
  p.setAction({ type: 'fish', obj: spot });
  assert.equal(heroAnimFrame(g, t1 + 3100).fish.phase, 'cast');
});

test('the viewfinder raises and holds the camera, then hands off to the shutter pose', () => {
  const game = actingHero(null);
  const { player } = game;
  const poseProp = 'basic_camera_rig';
  game.photoCamera = { state: 'framing', poseProp, poseTarget: { x: 9, y: 10 } };
  assert.equal(heroAnimFrame(game, 1000).id, 'photo_frame');
  assert.equal(player.faceX, -1, 'faces the walk subject');
  const raised = heroAnimFrame(game, 2000);
  assert.equal(raised.u, 1);
  assert.equal(raised.tool, poseProp);
  player.isMoving = true;
  assert.equal(heroAnimFrame(game, 2030).id, 'walk');
  player.isMoving = false;
  assert.equal(heroAnimFrame(game, 2070).u, 0, 'raises again after the player settles');
  const steady = heroAnimFrame(game, 2600);
  game.photoCamera.state = 'preview';
  game.bus.emit('skillpose', { id: 'photo_snap', prop: poseProp, target: game.photoCamera.poseTarget });
  const shutter = heroAnimFrame(game, 2616);
  assert.equal(shutter.id, 'photo_snap');
  assert.equal(shutter.tool, poseProp);
  assert.equal(shutter.ch.hand, steady.ch.hand, 'the camera stays raised across the shutter');
  assert.equal(heroAnimFrame(game, 3400).id, 'idle');
  const quiet = { calm: true };
  assert.deepEqual(sampleHeroClip('photo_frame', 1, quiet).ch, sampleHeroClip('photo_snap', 0, quiet).ch);
});

// ---------------- Attack timing: the clip fits the swing, the strike meets the hit ----------------
/** A headless game swinging this weapon type (dual wielding or not) every `iv` beats. */
function swingingGame(type, iv, dual = false) {
  const item = Object.keys(ITEMS).find((id) => ITEMS[id].equip?.weaponType === type);
  let sk = -1;
  const player = { isMoving: false, animMove: 0, action: null, swingDur: Math.max(120, Math.min(300, iv * COMBAT_BEAT_MS * 0.9)), swingProgress: () => sk };
  const game = { player, jobClass: 'swordsman', hitStop: 0, attackInterval: () => iv,
    equipment: { get: (slot) => (slot === 'weapon' || (dual && slot === 'shield') ? item : null), isDualWielding: () => dual } };
  return { game, swing: (k) => { sk = k; } };
}

test('auto-battle can move to the next foe while the committed attack finishes its contact', () => {
  const { game, swing } = swingingGame('sword', 2);
  const p = game.player;
  p.isMoving = true;
  p.facing = { dx: 1, dy: 0 };
  p.faceX = 1;
  assert.equal(heroAnimFrame(game, 1000).id, 'walk');
  const first = { alive: false }, next = { alive: true };
  p.swingAim = { target: first, facing: p.facing, faceX: p.faceX };
  p.isMoving = false;
  p.attackSerial = 1;
  swing(0);
  assert.equal(heroAnimFrame(game, 1016).kind, 'combat');
  const clock = strikeClock(game);
  p.action = { type: 'attack', npc: next };
  p.target = next;
  p.isMoving = true;
  p.facing = { dx: -1, dy: 0 };
  p.faceX = -1;
  const contact = heroAnimFrame(game, clock.firstHitAt + 1);
  assert.equal(contact.kind, 'combat');
  assert.equal(contact.look.faceX, 1, 'the strike still faces its original target');
  assert.equal(clock.blowAim.target, first);
  const departure = heroAnimFrame(game, clock.firstHitAt + 45);
  assert.equal(departure.id, 'walk', 'do not play the rest of the swing while moving');
  assert.equal(departure.look.faceX, -1);
  assert.ok(departure.look.turn > 0, 'turn away from the old swing smoothly');
  assert.equal(strikeClock(game), clock, 'the visual hand-off does not discard hit timing');
  p.isMoving = false;
  assert.equal(heroAnimFrame(game, clock.firstHitAt + 60).id, 'idle', 'stopping does not resume an abandoned swing');
});

test('a moving Fisher keeps the hook release clock during the step out of the cast', () => {
  const { game, swing } = swingingGame('casting_rod', 2);
  const p = game.player;
  p.isMoving = true;
  p.attackSerial = 1;
  swing(0);
  heroAnimFrame(game, 2000);
  const hook = { attackSerial: 1, shotHand: 'main' };
  const release = projectileRelease(game, hook);
  assert.equal(heroAnimFrame(game, release.time).kind, 'combat');
  game.reduceMotion = true;
  const leave = heroAnimFrame(game, release.time + 45);
  assert.equal(leave.id, 'walk');
  assert.equal(leave.look.turn, 0);
  assert.deepEqual(projectileRelease(game, hook), release);
});

test('rapid attacks let the visible swing reach the foe before restarting', () => {
  const { game, swing } = swingingGame('sword', 0.1);
  const p = game.player;
  p.attackSerial = 1;
  swing(0);
  heroAnimFrame(game, 1000);
  const clock = strikeClock(game);
  const contact = clock.firstHitAt;
  p.attackSerial = 2;
  assert.equal(heroAnimFrame(game, 1016).attackSerial, 1);
  p.attackSerial = 3;
  assert.equal(heroAnimFrame(game, contact + 1).attackSerial, 1);
  assert.equal(strikeClock(game).firstHitAt, contact);
  p.attackSerial = 4;
  assert.equal(heroAnimFrame(game, contact + 42).attackSerial, 4);
});

test('every attack clip fits inside its weapon\'s swing interval, wind-up held and strike quick', () => {
  const ids = new Set([...Object.values(WEAPON_CLIP), ...Object.values(DUAL_CLIPS).flat()]);
  for (const id of ids) {
    const clip = HERO_CLIPS[id];
    assert.ok(clip.hits?.length, `${id}: says when its blows land`);
    for (const h of clip.hits) assert.ok(h > 0.25 && h < 0.8, `${id}: a blow lands after a wind-up and before the recovery (${h})`);
    // Fast weapons shorten the clip to the new cadence. At the visual
    // minimum, several attacks share that swing so its contact stays visible.
    for (const iv of [0.25, 0.34, 0.5, 1, 1.5, 2, 4.7]) {
      const { game } = swingingGame('sword', iv);
      const ms = blowMs(game, clip);
      // The Sniper's rifle may use up to 460ms (86% of the gap before the
      // next attack) so its longer aim can settle (#1192).
      if (id === 'rifle') {
        const room = Math.min(460, iv * COMBAT_BEAT_MS * 0.86);
        assert.equal(ms, Math.max(game.player.swingDur, room > game.player.swingDur ? room : 0), `${id} @${iv}: the aim fits before the next shot`);
      } else if (clip.shot) assert.equal(ms, game.player.swingDur, `${id}: a shot keeps the game's swing time`);
      else {
        assert.ok(ms >= game.player.swingDur, `${id} @${iv}: never shorter than the game's swing`);
        assert.ok(ms <= Math.max(game.player.swingDur, iv * COMBAT_BEAT_MS), `${id} @${iv}: fits the visible swing (${ms}ms)`);
      }
    }
    // Melee blows: the painted arm holds its wind-up (arc 0.85..1), then the
    // strike itself (arc 1 -> 3) is quick. Since #1195 the wind-up is shorter
    // and the hand travels through the in-between poses, so the hold is about
    // 11-15% of the clip and the strike 17-24%.
    if (clip.shot || !clip.tracks.arc) continue;
    let held = 0, strike = 0;
    for (let i = 0; i < 400; i++) {
      const a = sampleHeroClip(id, i / 400).ch.arc;
      if (a >= 0.85 && a <= 1) held++;
      else if (a > 1 && a < 3) strike++;
    }
    assert.ok(held / 400 >= 0.10, `${id}: the wind-up is held (${held / 4}% of the clip)`);
    assert.ok(strike / 400 <= 0.25, `${id}: the strike is quick (${strike / 4}% of the clip)`);
  }
});

test('each blow strikes at the moment its hit feedback is shown, and a hit-stop freezes the strike', () => {
  for (const [type, dual] of [['sword', false], ['warhammer', false], ['spear', false], ['scimitar', true], ['dagger', true], ['claws', false]]) {
    for (const stop of [0, 70]) {
      const { game, swing } = swingingGame(type, 1, dual);
      const t0 = 5000;
      swing(0); heroAnimFrame(game, t0);
      const clock = strikeClock(game);
      assert.ok(clock, `${type}: a melee blow holds its hit feedback back`);
      const hits = clock.hitTimes, first = hits[0];
      // A crit's hit-stop is dealt with the damage, as the swing starts.
      game.hitStop = stop;
      const peaks = [];
      let was = 0, uAtHit = -1, uAfter = -1;
      for (let t = t0 + 2; t < t0 + 800; t += 2) {
        swing(t - t0 < game.player.swingDur ? (t - t0) / game.player.swingDur : -1);
        const f = heroAnimFrame(game, t);
        if (f.kind !== 'combat') break;
        game.hitStop = Math.max(0, game.hitStop - 2);
        if (f.ch.impact >= 0.99 && was < 0.99) peaks.push(t);
        was = f.ch.impact;
        if (uAtHit < 0 && t >= first) uAtHit = f.u;
        if (uAfter < 0 && t >= first + 40) uAfter = f.u;
      }
      // (hitTimes is the renderer's live clock: a hit-stop pushes the later blows back.)
      assert.equal(peaks.length, hits.length, `${type}: one strike frame per blow`);
      peaks.forEach((p, i) => assert.ok(Math.abs(p - hits[i]) <= 6, `${type} (hit-stop ${stop}): blow ${i + 1} strikes at ${p - t0}ms, its hit shows at ${hits[i] - t0}ms`));
      assert.equal(hits[0], first, `${type}: the first blow is never moved by the hit-stop`);
      // The hit-stop is played on the strike: the clip all but freezes there.
      const crawl = uAfter - uAtHit;
      if (stop) assert.ok(crawl < 0.04, `${type}: frozen on the strike for the hit-stop (${crawl.toFixed(3)})`);
      else assert.ok(crawl > 0.05, `${type}: without one it carries on through (${crawl.toFixed(3)})`);
    }
  }
});

test('the Lancer lowers the spear from its upright guard into the thrust, not in one frame', () => {
  assert.equal(weaponClipId('spear'), 'thrust');
  assert.equal(sampleHeroClip('thrust', 0.1).guardIn, true, 'the thrust starts from the guard');
  // The painted wind-up shows from arc 0.4: it takes a good part of the coil
  // (not a frame or two of a 270ms clip) to come down to its own aim at arc 1.
  let shown = -1, aimed = -1;
  for (let u = 0; u <= 0.4; u += 0.005) {
    const a = sampleHeroClip('thrust', u).ch.arc;
    if (shown < 0 && a > 0.4) shown = u;
    if (aimed < 0 && a >= 0.99) aimed = u;
  }
  assert.ok(aimed - shown >= 0.08, `lowered over ${(aimed - shown).toFixed(3)} of the clip`);
  assert.equal(sampleHeroClip('slash', 0.1).guardIn, false, 'other clips coil as before');
});

// A canvas stand-in that records each point an arm is drawn from: a mitten
// arm's stroke starts at the shoulder; a painted arm (and the tool) is drawn
// translated to it (when earlier tests left pictures loaded).
function strokeStarts() {
  const starts = [];
  const c = new Proxy({ globalAlpha: 1 }, {
    get: (t, k) => (k in t ? t[k] : k === 'moveTo' || k === 'translate' ? (x, y) => starts.push([x, y]) : () => {}),
    set: (t, k, v) => { t[k] = v; return true; },
  });
  return { c, starts };
}

test("the Brawler's life-skill arms hang from his gi's sleeve ends, the back one over the body", () => {
  // His gi is as pale as his arms: from the usual shoulders, inside the chest,
  // they vanished into it and left two empty sleeves (fishing, chopping...).
  for (const id of ['woodcut', 'fish_rod', 'mine']) {
    const anim = sampleHeroClip(id, 0.3, { kind: 'skill', tool: 'bronze_axe', jobClass: 'brawler' });
    const front = strokeStarts(), back = strokeStarts();
    drawHeroArm(front.c, anim, 'front', -11);
    drawHeroArm(back.c, anim, 'back', -11);
    assert.ok(front.starts.some(([x, y]) => x === 18.5 && y === -9), `${id}: front arm out at the sleeve (${JSON.stringify(front.starts)})`);
    assert.ok(!front.starts.some(([x]) => x === 8), `${id}: not from inside the chest`);
    assert.deepEqual(back.starts[0], [-8.4, -11.1], `${id}: back arm out at the other sleeve`);
  }
  assert.equal(armInFront('brawler'), true, 'his back arm is drawn over the body, as his rig arm is');
  // Classes with default shoulders draw the far arm behind the body.
  const anim = sampleHeroClip('woodcut', 0.3, { kind: 'skill', tool: 'bronze_axe', jobClass: 'paladin' });
  const paladin = strokeStarts();
  drawHeroArm(paladin.c, anim, 'front', -11);
  assert.ok(paladin.starts.some(([x, y]) => x === 8 && y === -11), JSON.stringify(paladin.starts));
  assert.equal(armInFront('paladin'), false);
});

test('the axe chops blade first and the pickaxe is held by its handle', () => {
  // The handle held out level toward the tree (angle 0) at the bite of a
  // downswing: the head moves down, so the blade must be on the lower side.
  // The sticker's blade edge is at its left (about 0.12, 0.45), its poll at
  // the head's upper right (about 0.55, 0.12).
  const blade = propPoint('bronze_axe', 0.12, 0.45, 0), poll = propPoint('bronze_axe', 0.55, 0.12, 0);
  assert.ok(blade[1] > 2 && poll[1] < -2, `blade at y ${blade[1].toFixed(1)}, poll at y ${poll[1].toFixed(1)}`);
  assert.ok(blade[0] > 10, 'the head is out at the end of the handle');
  // Both tools: the end of the handle is near the hand and the handle runs
  // along the arm's line to the head (not off to one side of the fist).
  for (const [id, end, mid] of [['bronze_axe', [0.88, 0.88], [0.62, 0.57]], ['bronze_pickaxe', [0.88, 0.88], [0.66, 0.6]]]) {
    const e = propPoint(id, ...end, 0), m = propPoint(id, ...mid, 0);
    assert.ok(Math.hypot(...e) < 6, `${id}: handle end ${e.map((v) => v.toFixed(1))} by the hand`);
    assert.ok(m[0] > 3 && Math.abs(m[1]) < 2, `${id}: handle ${m.map((v) => v.toFixed(1))} along the arm`);
  }
});
