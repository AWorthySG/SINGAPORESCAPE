// Class jobs (src/data/classQuests/, src/game/classquests.js, docs/class-quests.md):
// the data is checked against the game's real ids, every class is accounted for,
// and each pilot job is played from accept to hand-in on a real Game.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave, saveGame, loadGame } from '../src/game/save.js';
import { CLASSES } from '../src/data/classes.js';
import { NPCS } from '../src/data/npcs.js';
import { LIFE_SKILLS, skillXpForLevel } from '../src/data/xp.js';
import {
  CLASS_QUESTS, CLASS_QUESTS_BY_CLASS, CLASS_GROUPS, TODO_CLASSES, QUESTS_PER_CLASS, validateClassQuests, combatSkillFor,
} from '../src/data/classQuests/index.js';
import * as CQ from '../src/game/classquests.js';
import { regionDialogue } from '../src/game/regionquests.js';
import { questNeeds } from '../src/game/offerings.js';
import { SAVE_KEY } from '../src/config.js';

// The final integrator flips this once every class has its three jobs.
const REQUIRE_ALL_CLASSES = true;
const PILOTS = ['delivery_rider', 'swordsman', 'wizard', 'hawker', 'rogue', 'monk', 'archer', 'dancer', 'tuition_teacher', 'policeman', 'firefighter', 'wildlife_rescuer', 'property_agent', 'personal_trainer', 'queue_marshal', 'karung_guni', 'grab_driver'];

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

function newGame(classId, layout) {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game(layout ? { layout } : undefined);
  g.start();
  g.chooseClass(classId);
  g.ui = new Proxy({}, { get: () => () => {} });
  g.checkAchievements = () => {};      // keep award payouts out of the sums
  g.skills.timeMult = () => 1;         // no golden hours or rested bonus in the sums
  return g;
}

const npcFor = (g, id) => g.npcs.find((n) => n.npcId === id);

/** Talk to `npcId` and pick the option that runs `action`. */
function choose(g, npcId, action) {
  const npc = npcFor(g, npcId);
  assert.ok(npc, `${npcId} stands in the world`);
  const tree = regionDialogue(g, npc);
  const opt = tree.start.options.find((o) => o.action === action);
  assert.ok(opt, `${npcFor(g, npcId).name} offers ${action} (has: ${tree.start.options.map((o) => o.label).join(' / ')})`);
  g.handleDialogueAction(opt.action);
}

/** One kill of a monster the step counts: a living one, or one brought back. */
function killOne(g, st) {
  const fits = (n) => (st.npc ? n.npcId === st.npc : n.def.family === st.family) && !n.def.boss && !n.rqFoe;
  const n = g.npcs.find((m) => m.alive && fits(m)) || g.npcs.find(fits);
  assert.ok(n, `a ${st.npc || st.family} lives on the island`);
  n.alive = true;
  n.hp = 0;
  g.killNpc(n);
}

test('the class job data names only real people, items, places and monsters', () => {
  assert.deepEqual(validateClassQuests(), []);
  const ids = CLASS_QUESTS.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length, 'ids are unique');
  for (const q of CLASS_QUESTS) {
    assert.match(q.id, new RegExp(`^cq_${q.cls}_[a-z0-9_]+$`));
    assert.equal(q.combat, combatSkillFor(q.cls));
    assert.ok(LIFE_SKILLS.has(q.life) && q.life !== q.combat, `${q.id} pays a life skill`);
    assert.ok(['talk', 'give'].includes(q.steps.at(-1).kind), `${q.id} ends with someone`);
  }
  // Each file holds its own group, and the groups cover every class once.
  const grouped = Object.values(CLASS_GROUPS).flat();
  assert.deepEqual([...grouped].sort(), CLASSES.map((c) => c.id).sort());
  // A broken entry is reported, and kept out of the game.
  const problems = validateClassQuests({ street: { hawker: { life: 'attack', quests: [{ id: 'bad id', giver: 'rat', steps: [{ kind: 'dance' }] }] } } });
  assert.ok(problems.length >= 4, problems.join('\n'));
});

test(`every class has ${QUESTS_PER_CLASS} class jobs${REQUIRE_ALL_CLASSES ? '' : ' (still to write: printed, not failed)'}`, () => {
  for (const id of PILOTS) assert.equal(CLASS_QUESTS_BY_CLASS[id]?.length, QUESTS_PER_CLASS, `${id} is a written pilot`);
  for (const c of CLASSES) {
    const n = CLASS_QUESTS_BY_CLASS[c.id]?.length || 0;
    assert.ok(n === 0 || n === QUESTS_PER_CLASS, `${c.id} has ${n} jobs: 0 or ${QUESTS_PER_CLASS}`);
  }
  if (TODO_CLASSES.length) console.log(`# class jobs still to write (${TODO_CLASSES.length}/${CLASSES.length}): ${TODO_CLASSES.join(', ')}`);
  if (REQUIRE_ALL_CLASSES) assert.deepEqual(TODO_CLASSES, []);
});

test('every giver and every person a job visits stands on both maps', async () => {
  await CQ.classJobsReady;
  const people = new Set(CLASS_QUESTS.flatMap((q) => [q.giver, ...q.steps.map((s) => s.to).filter(Boolean)]));
  for (const layout of ['legacy', 'singapore']) {
    const g = newGame('swordsman', layout);
    for (const id of people) assert.equal(g.npcs.filter((n) => n.npcId === id).length, 1, `${id} stands once on the ${layout} map`);
    // A pick-up point has the shop it names.
    for (const q of CLASS_QUESTS) for (const st of q.steps) {
      if (st.kind !== 'give' || !st.zone) continue;
      for (const v of st.via) {
        if (v.shop) assert.ok(g.npcs.some((n) => n.npcId === v.shop && g.world.zoneAt(n.spawnX, n.spawnY)?.name === st.zone), `${q.id}: a ${v.shop} in ${st.zone} (${layout})`);
        else assert.ok(g.world.objects.some((o) => o.objId === v.obj && g.world.zoneAt(o.x, o.y)?.name === st.zone), `${q.id}: ${v.obj} in ${st.zone} (${layout})`);
      }
    }
    assert.ok(NPCS[CLASS_QUESTS[0].giver].dialogue === 'region');
  }
});

for (const classId of PILOTS) {
  test(`${classId}: every job plays from accept to hand-in and pays its XP`, async () => {
    await CQ.classJobsReady;
    const g = newGame(classId);
    const jobs = CQ.classJobsFor(g);
    assert.equal(jobs.length, 3);
    for (const [i, l] of jobs.entries()) {
      assert.equal(CQ.classJobStatus(g, l), 'available', l.id);
      // The first job is taken from its giver, the others from the journal.
      if (i === 0) {
        const tree = regionDialogue(g, npcFor(g, l.giver));
        const ask = tree.start.options.find((o) => o.next === 'classJobs');
        assert.ok(ask, `${l.giver} offers class work`);
        const pick = tree.classJobs.options.find((o) => o.next === `classJob:${l.id}`);
        assert.ok(pick, `${l.name} is on offer`);
        const take = tree[pick.next].options.find((o) => o.action === `rq:cqstart:${l.id}`);
        g.handleDialogueAction(take.action);
      } else {
        assert.equal(g.questGuide(l.id).npcId, l.giver, 'Go leads to the giver first');
        assert.ok(CQ.startClassJob(g, l.id));
      }
      assert.equal(CQ.classJobStatus(g, l), 'active');
      // One job at a time: the ones not yet done wait (the done ones are cooling down).
      for (const other of jobs.slice(i + 1)) {
        assert.equal(CQ.classJobStatus(g, other), 'busy');
        assert.equal(CQ.startClassJob(g, other.id), false);
      }

      let pay = null, before = null;
      for (const [k, st] of l.steps.entries()) {
        assert.equal(g.classJobs.active.step, k, `${l.id} is on step ${k + 1}`);
        const guide = g.questGuide(l.id);
        assert.notEqual(guide.kind, 'none', `${l.id} step ${k + 1} can be guided`);
        const last = k === l.steps.length - 1;
        if (last) { pay = CQ.classJobPayout(g, l); before = { ...g.skills.xp, coins: g.inventory.count('coins') }; }
        if (st.kind === 'kill') {
          assert.equal(guide.kind, 'hunt');
          for (let n = 0; n < st.qty; n++) killOne(g, st);
        } else if (st.kind === 'foe') {
          assert.ok(guide.npc?.alive, 'the named foe waits');
          assert.equal(guide.npc.def.name, st.name);
          guide.npc.hp = 0;
          g.killNpc(guide.npc);
        } else if (st.kind === 'give') {
          g.inventory.remove(st.item, g.inventory.count(st.item));
          const source = g.questGuide(l.id);
          if (st.via[0].shop) { assert.equal(source.npcId, st.via[0].shop); if (st.zone) assert.equal(source.zone, st.zone); }
          else assert.equal(source.kind, 'obj');
          assert.ok(questNeeds(g).has(st.item), 'the shrine keeps the hand-in');
          g.inventory.add(st.item, st.qty);
          choose(g, st.to || l.giver, `rq:talk:${l.id}`);
          assert.equal(g.inventory.count(st.item), 0, 'handed in');
        } else {
          choose(g, st.to || l.giver, `rq:talk:${l.id}`);
        }
      }
      assert.equal(g.classJobs.active, null, `${l.id} is finished`);
      for (const skill of [l.combat, l.life]) {
        const gained = g.skills.xp[skill] - before[skill];
        assert.ok(pay.xp[skill] > 0, `${l.id} pays ${skill}`);
        assert.ok(Math.abs(gained - pay.xp[skill]) <= Math.max(2, pay.xp[skill] * 0.01), `${l.id}: ${gained} ${skill} XP, promised ${pay.xp[skill]}`);
      }
      assert.equal(g.inventory.count('coins') - before.coins, pay.coins);
      assert.equal(g.classJobs.times[l.id], 1);
      assert.equal(CQ.classJobStatus(g, l), 'cooldown');
      assert.equal(CQ.startClassJob(g, l.id), false, 'not again straight away');
    }
    // The wait is play time: once it has passed, the job is back on offer.
    g.playMs += CQ.CLASS_JOB_COOLDOWN_MS;
    for (const l of jobs) assert.equal(CQ.classJobStatus(g, l), 'available');
  });
}

test('job XP grows with level and triples both rounded base awards', async () => {
  await CQ.classJobsReady;
  const g = newGame('swordsman');
  const l = CQ.classJobsFor(g)[0];
  const low = CQ.classJobPayout(g, l);
  g.skills.addXp('attack', 5e9);
  g.skills.addXp(l.life, 5e8);
  const high = CQ.classJobPayout(g, l);
  assert.ok(high.xp.attack > low.xp.attack * 100 && high.xp[l.life] > low.xp[l.life] * 100, 'late jobs stay worth doing');
  assert.ok(high.coins > low.coins);
  for (const [skill, levels] of [['attack', CQ.COMBAT_LEVELS_PAID], [l.life, CQ.LIFE_LEVELS_PAID]]) {
    const L = g.skills.level(skill), x0 = g.skills.xp[skill];
    const cost = skillXpForLevel(g.skills, skill, L + 1) - skillXpForLevel(g.skills, skill, L);
    assert.equal(high.xp[skill], Math.round(cost * levels * l.effort) * 3);
    g.skills.addXp(skill, high.raw[skill]);
    assert.ok(g.skills.level(skill) - L <= Math.ceil(levels * l.effort * 3), `${skill}: within the level allowance`);
    g.skills.xp[skill] = x0;
  }
});

test('class jobs save and load; an older save starts with none; another class’s job is dropped', async () => {
  await CQ.classJobsReady;
  const g = newGame('wizard');
  const [a, b] = CQ.classJobsFor(g);
  assert.ok(CQ.startClassJob(g, a.id));
  g.classJobs.ready[b.id] = g.playMs + 60_000;
  g.classJobs.times[b.id] = 4;
  saveGame(g);
  const h = new Game();
  assert.ok(loadGame(h));
  assert.equal(h.classJobs.active.id, a.id);
  assert.equal(h.classJobs.times[b.id], 4);
  assert.equal(CQ.classJobStatus(h, b), 'cooldown');
  // An older save (no classJobs field) loads with nothing running.
  const old = JSON.parse(localStorage.getItem(SAVE_KEY));
  delete old.classJobs;
  localStorage.setItem(SAVE_KEY, JSON.stringify(old));
  const k = new Game();
  assert.ok(loadGame(k));
  assert.equal(k.classJobs.active, null);
  assert.deepEqual(k.classJobs.ready, {});
  // A job that isn't for your class can't stay on the go.
  k.classJobs.active = { id: CLASS_QUESTS_BY_CLASS.swordsman[0].id, state: 'active', step: 0, n: 0 };
  assert.equal(CQ.activeClassJob(k), null);
  assert.equal(k.classJobs.active, null);
  // Giving up a job frees it at once, with no wait.
  assert.ok(CQ.startClassJob(k, a.id));
  assert.ok(CQ.abandonClassJob(k));
  assert.equal(CQ.classJobStatus(k, a), 'available');
});

test('class jobs never count as quests to finish', async () => {
  await CQ.classJobsReady;
  const g = newGame('hawker');
  assert.ok(!Object.keys(g.quests).some((id) => id.startsWith('cq_')), 'not in game.quests (the Quester award counts those)');
});
