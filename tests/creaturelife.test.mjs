// Creature life (src/game/creaturelife.js): day creatures sleep at night and
// wake when hit or walked right up to, prey bolts a short way when nearly
// beaten and comes back, packs call at most two kin, idle habits are a pose
// only, and auto battle still finishes off a monster that ran.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { clearSave } from '../src/game/save.js';
import { chebyshev } from '../src/core/utils.js';
import { creatureTick, creatureState, creatureTraits, isAsleep, lifePose, FLEE_TILES, FLEE_TICKS, PACK_MAX } from '../src/game/creaturelife.js';
import { SLEEP_LINE } from '../src/data/npcchatter.js';

function fakeStorage() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; }
const MIDNIGHT = 0, NOON = 0.5 * 10 * 60 * 1000;

function setup(style = 'melee') {
  globalThis.localStorage = fakeStorage(); clearSave();
  const g = new Game(); g.start(); g.chooseStartingStyle(style);
  g.ui = new Proxy({}, { get: () => () => {} });
  return g;
}
// A monster on open ground near the player (the start plaza), with only it about.
function only(g, list) { g.npcs = list; return list; }
const mk = (g, id, dx, dy, def = {}) => {
  const p = g.player, n = new NPC(id, p.x + dx, p.y + dy, 0, {});
  n.def = { ...n.def, ...def };
  return n;
};
// Tick until `fn` holds (or give up), returning the ticks it took.
function until(g, fn, max) {
  for (let i = 0; i < max; i++) { if (fn()) return i; g.update(600); }
  return fn() ? max : -1;
}

test('species habits: day creatures, night creatures, prey and packs', () => {
  const g = setup();
  const t = (id) => creatureTraits(new NPC(id, g.player.x, g.player.y, 0, {}).def);
  assert.ok(t('wild_stray_dog').day && t('wild_stray_dog').pack, 'dogs keep day hours and run in packs');
  assert.ok(t('fruit_bat').night && !t('fruit_bat').day, 'bats come out at night');
  assert.ok(t('kancil').prey && !t('kancil').pack, 'mousedeer are prey');
  assert.ok(t('monitor_lizard').basks, 'lizards bask');
});

test('a day creature dozes off at night: no aggro, a Zzz, and wakes when hit', () => {
  const g = setup();
  const p = g.player;
  g.playMs = MIDNIGHT;
  // An aggressive dog three tiles off: well inside its aggro range of 4.
  const dog = mk(g, 'wild_stray_dog', 3, 0);
  dog.wander = 0;
  only(g, [dog]);
  dog.tick(g);   // makes its state
  creatureState(dog).sleepy = true;   // (a few in every area stay up as sentries)
  dog.target = null; g._aggroAttackers = 0;
  dog.x = dog.tx = dog.spawnX; dog.y = dog.ty = dog.spawnY; dog.stopNow?.();
  assert.ok(until(g, () => isAsleep(dog) || dog.target, 80) >= 0);
  assert.ok(isAsleep(dog) && !dog.target, 'it fell asleep before noticing you');
  let zzz = false;
  for (let i = 0; i < 30; i++) { g.update(600); zzz ||= dog.chatTimer > 0 && dog.chatText === SLEEP_LINE; }
  assert.ok(isAsleep(dog) && !dog.target, 'asleep, it leaves you be while you stand three tiles away');
  assert.ok(zzz, 'it shows a Zzz...');
  assert.equal(dog.x, dog.spawnX, 'it stands still while asleep');
  lifePose(dog, 0);
  const pose = lifePose(dog, 1000);
  assert.ok(pose && pose.sy < 1, 'it is drawn curled up');

  // Hit it: it wakes and fights back.
  g.attackNpc(dog);
  assert.ok(until(g, () => !isAsleep(dog) && dog.target === p, 20) >= 0, 'woken by the blow, it fights back');
});

test('walking right up to a sleeper wakes it; daybreak wakes the rest', () => {
  const g = setup();
  const p = g.player;
  g.playMs = MIDNIGHT;
  const a = mk(g, 'wild_stray_dog', 3, 0), b = mk(g, 'wild_stray_dog', -6, 0);
  for (const n of [a, b]) n.wander = 0;
  only(g, [a, b]);
  a.tick(g); b.tick(g);
  creatureState(a).sleepy = creatureState(b).sleepy = true;
  for (const n of [a, b]) { n.target = null; n.x = n.tx = n.spawnX; n.y = n.ty = n.spawnY; }
  g._aggroAttackers = 0;
  until(g, () => (isAsleep(a) && isAsleep(b)) || a.target || b.target, 120);
  assert.ok(isAsleep(a) && isAsleep(b), 'both asleep');
  // Step next to the first.
  p.x = p.tx = a.x - 1; p.y = p.ty = a.y;
  g.update(600);
  assert.ok(!isAsleep(a), 'walking right up to it wakes it');
  assert.ok(isAsleep(b), 'the other sleeps on');
  // Morning.
  g.playMs = NOON;
  assert.ok(until(g, () => !isAsleep(b), 60) >= 0, 'it wakes at daybreak');
});

test('night creatures are about more after dark (and nobody sleeps by day)', () => {
  const g = setup();
  const bat = mk(g, 'fruit_bat', 3, 0);
  only(g, [bat]);
  g.playMs = MIDNIGHT;
  bat.wanderCooldown = 10;
  creatureTick(g, bat);
  assert.equal(bat.wanderCooldown, 9, 'its next stroll comes a tick sooner each tick at night');
  g.playMs = NOON; g.tickCount++;
  bat.wanderCooldown = 10;
  creatureTick(g, bat);
  assert.equal(bat.wanderCooldown, 10, 'by day it keeps the usual pace');
  const dog = mk(g, 'wild_stray_dog', 2, 2);
  only(g, [dog]);
  for (let i = 0; i < 100; i++) { g.tickCount++; creatureTick(g, dog); }
  assert.ok(!isAsleep(dog), 'nobody sleeps by day');
});

test('nearly beaten prey bolts a few tiles for ~2 seconds, then comes back to fight', () => {
  const g = setup();
  const p = g.player;
  g.playMs = NOON;
  const deer = mk(g, 'kancil', 1, 0, { maxHit: 1 });
  only(g, [deer]);
  const x0 = deer.x, y0 = deer.y;
  deer.hp = Math.floor(deer.maxHp * 0.1); deer.target = p;
  g.tickCount++;
  assert.equal(creatureTick(g, deer), true, 'it runs');
  const s = creatureState(deer);
  assert.ok(s.fled && s.fleeUntil > g.tickCount, 'off it goes');
  assert.ok(deer.isMoving, 'with a path away');
  let far = 0, fleeTicks = 0;
  for (let i = 0; i < FLEE_TICKS + 2; i++) {
    deer.update(600); g.tickCount++;
    if (creatureTick(g, deer)) fleeTicks++;
    far = Math.max(far, chebyshev(deer.x, deer.y, x0, y0));
  }
  assert.ok(far >= 1 && far <= FLEE_TILES, `ran ${far} tiles (at most ${FLEE_TILES})`);
  assert.ok(fleeTicks < FLEE_TICKS, 'for no more than ~2 seconds');
  assert.equal(s.fleeUntil, 0, 'then it turns back');
  assert.equal(deer.target, p, 'still after you, and still yours to fight');
  assert.ok(deer.attackable, 'and still attackable');
  // Once a fight: hurt again, it doesn't run again.
  g.tickCount++;
  assert.equal(creatureTick(g, deer), false, 'it only runs once a fight');
  // Healthy prey, champions and bosses never run.
  const champ = mk(g, 'kancil', -2, 0); champ.makeChampion(); champ.hp = 1; champ.target = p;
  g.tickCount++;
  assert.equal(creatureTick(g, champ), false, 'champions stand their ground');
});

for (const style of ['melee', 'ranged']) {
  test(`auto battle (${style}) still finishes off a monster that bolts`, () => {
    const g = setup(style);
    const p = g.player;
    g.playMs = NOON;
    const deer = mk(g, 'kancil', 3, 0, { aggressive: false, maxHit: 1 });
    // Big enough that, once under 15%, it takes several more blows: the hunt
    // goes on through the bolt and the chase (a fresh hero hits for ~30).
    deer.maxHp = 2400; deer.hp = 330;
    only(g, [deer]);
    let ran = false, ticks = 0;
    g.toggleAutoBattle(true);
    for (; ticks < 400 && deer.alive; ticks++) {
      g.update(600);
      ran ||= !!creatureState(deer)?.fled;
      if (p.hp < g.maxHp() * 0.5) p.hp = g.maxHp();   // this is about the chase, not the fight
    }
    assert.ok(ran, 'the mousedeer did run');
    assert.ok(!deer.alive, `auto battle finished it off (after ${ticks} ticks)`);
    assert.ok(ticks < 300, `in reasonable time (${ticks} ticks)`);
  });
}

test('a pack calls at most two kin, only aggressive ones close by that you are a match for', () => {
  const g = setup();
  const p = g.player;
  g.playMs = NOON;
  g.fightLevel = () => 12;   // a fair match for level-9 dogs
  const hit = mk(g, 'wild_stray_dog', 1, 0);
  const kin = [mk(g, 'wild_stray_dog', 3, 1), mk(g, 'wild_stray_dog', 3, -1), mk(g, 'wild_stray_dog', 4, 0)];
  const far = mk(g, 'wild_stray_dog', 1, 9);         // out of earshot
  const tame = mk(g, 'stray_dog', 2, 2);             // a placid stray never joins
  only(g, [hit, ...kin, far, tame]);
  for (const n of g.npcs) n.target = null;
  hit.target = p; hit.hp -= 1;
  g.tickCount++; hit.tick(g);
  const joined = kin.filter((n) => n.target === p);
  assert.equal(joined.length, PACK_MAX, `exactly ${PACK_MAX} kin join`);
  assert.ok(!far.target && !tame.target, 'not ones far off, nor placid ones');
  // A joiner doesn't call more kin in turn, and the call is once a fight.
  for (const n of joined) { n.hp -= 1; g.tickCount++; n.tick(g); }
  assert.equal(kin.filter((n) => n.target === p).length, PACK_MAX, 'no snowball');

  // Badly hurt, or far too strong for them: nobody comes.
  for (const why of ['hurt', 'too strong']) {
    const g2 = setup(); g2.playMs = NOON; g2.fightLevel = () => 12;
    const a = mk(g2, 'wild_stray_dog', 1, 0), b = mk(g2, 'wild_stray_dog', 3, 0);
    only(g2, [a, b]);
    a.target = g2.player; b.target = null; a.hp -= 1;
    if (why === 'hurt') g2.player.hp = Math.floor(g2.maxHp() * 0.3); else g2.fightLevel = () => 60;
    g2.tickCount++; a.tick(g2);
    assert.ok(!b.target, `no kin join when you are ${why}`);
  }
});

test('idle habits are a pose only: the monster keeps one shape and Math.random is untouched', () => {
  const g = setup();
  g.playMs = NOON;
  const liz = mk(g, 'monitor_lizard', 3, 0);
  only(g, [liz]);
  const keys = Object.keys(liz).join(',');
  const real = Math.random;
  let posed = false, bask = false;
  Math.random = () => { throw new Error('creature life rolled Math.random'); };
  try {
    for (let i = 0; i < 200; i++) {
      g.tickCount++;
      creatureTick(g, liz);
      const pose = lifePose(liz, i * 600);
      posed ||= !!pose;
      bask ||= creatureState(liz).act === 'bask';
    }
  } finally { Math.random = real; }
  assert.ok(posed, 'it does something now and then');
  assert.ok(bask, 'a lizard basks in the sun');
  assert.equal(Object.keys(liz).join(','), keys, 'nothing new is hung on the monster');
  assert.equal(liz.x, liz.spawnX, 'a pose, not a move');
});
