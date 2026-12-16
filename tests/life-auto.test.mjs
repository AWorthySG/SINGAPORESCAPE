import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { SKILLS } from '../src/data/skills.js';
import { BIRD_BY_ID, SESSION_TICKS } from '../src/data/songbirds.js';
import { FLIGHT_TICKS, KITE_FLIGHTS } from '../src/data/wau.js';
import { QB_ACTIONS, activeLifeAuto, lifeAutoPlan, runQuickAction, startLifeAuto, stopLifeAuto } from '../src/game/quickbar.js';

function fresh() {
  const g = new Game();
  g.npcs = [];
  // A UI that does nothing (closeModal, showBanner...) unless a test sets a method.
  g.ui = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => {}) });
  return g;
}
function standBy(g, o) {
  g.player.stopNow();
  g.player.x = g.player.tx = o.x;
  g.player.y = g.player.ty = o.y + 1;
}
function work(g, count) {
  for (let i = 0; i < count; i++) {
    g.tickCount++;
    g.resolvePlayerAction();
  }
}

test('each noncombat skill has an Auto plan and shortcut, previews never spend or start', () => {
  const g = fresh();
  g.inventory.add('coins', 100000);
  for (const { id, group } of SKILLS) {
    const plan = lifeAutoPlan(g, id);
    if (group === 'combat') {
      assert.equal(plan, null, id);
      assert.equal(QB_ACTIONS['auto:' + id], undefined);
      continue;
    }
    assert.ok(plan.action && plan.hint, id);
    assert.equal(plan.active, false, id);
    assert.equal(QB_ACTIONS['auto:' + id].on(g), false, id);
  }
  for (const id of ['songbirds', 'hawkering', 'orchids', 'beekeeping', 'kampong_keeping', 'wau']) {
    assert.equal(startLifeAuto(g, id), false, id);
  }
  assert.equal(g.inventory.count('coins'), 100000);
  assert.equal(g.hawker.rented, false);
  assert.equal(g.player.action, null);
  assert.equal(g.autoGather, false);
});

test('picked gardens take precedence in Auto, stopping cancels the walk without clearing saved picks', () => {
  const g = fresh();
  g.inventory.add('chilli_seed', 3);
  g.gatherPicks.add('coffee_garden');
  g.setGatherRange('farming', 0);
  assert.ok(runQuickAction(g, 'auto:farming'));
  assert.equal(g._autoLife.picks, 'farming');
  assert.equal(g._autoLife.objId, 'coffee_garden');
  assert.equal(activeLifeAuto(g), 'farming');
  assert.equal(stopLifeAuto(g, 'fishing'), false, 'a stale Stop button cannot interrupt another job');
  assert.ok(runQuickAction(g, 'auto:farming'));
  assert.equal(g.player.action, null);
  assert.equal(g.player.isMoving, false);
  assert.equal(g.activeRoute, null);
  assert.equal(g._autoLife, null);
  assert.equal(g.inventory.count('chilli_seed'), 3);
  assert.ok(g.gatherPicks.has('coffee_garden'));
});

test('make all retires the old gathering job and ends when the ingredients are gone', () => {
  const g = fresh();
  g.inventory.add('bronze_axe', 1);
  assert.ok(startLifeAuto(g, 'woodcutting'));
  g.inventory.add('raw_chicken', 3);
  assert.equal(lifeAutoPlan(g, 'cooking').first.rawId, 'raw_chicken');
  assert.ok(startLifeAuto(g, 'cooking'));
  assert.equal(activeLifeAuto(g), 'cooking');
  assert.equal(g._autoLife, null);
  standBy(g, g.player.action.obj);
  work(g, 2);
  g._autoLifeTick();
  assert.equal(g.inventory.count('raw_chicken'), 0);
  assert.equal(activeLifeAuto(g), null);
});

test('Agility and Thieving start repeatable jobs even when Auto Gather was off', () => {
  const g = fresh();
  for (const [skill, type] of [['agility', 'agility'], ['thieving', 'stall']]) {
    assert.equal(g.autoGather, false);
    assert.ok(startLifeAuto(g, skill));
    assert.equal(g.autoGather, true);
    assert.equal(g.player.action.type, type);
    assert.equal(activeLifeAuto(g), skill);
    assert.ok(stopLifeAuto(g, skill));
    assert.equal(g.player.action, null);
  }
});

test('Parenting trains independently of gathering and manual shortcuts open its guide', () => {
  const g = fresh();
  g.inventory.add('bronze_axe', 1);
  assert.ok(startLifeAuto(g, 'woodcutting'));
  const action = g.player.action;
  let opened;
  g.ui.openSkillGuide = (id) => { opened = id; };
  assert.ok(runQuickAction(g, 'life:parenting'));
  assert.equal(opened, 'parenting');
  assert.equal(g.parenting.auto, false);
  assert.ok(startLifeAuto(g, 'parenting'));
  assert.ok(g.skills.xp.parenting > 0);
  assert.ok(lifeAutoPlan(g, 'parenting').active);
  assert.equal(activeLifeAuto(g), 'woodcutting');
  assert.ok(stopLifeAuto(g, 'parenting'));
  assert.equal(g.player.action, action);
  assert.equal(g.autoGather, true);
});

test('a free island practice trip earns ongoing XP and cancels with Auto Gather', () => {
  const g = fresh();
  const plan = lifeAutoPlan(g, 'music');
  standBy(g, plan.target);
  assert.ok(startLifeAuto(g, 'music'));
  assert.equal(activeLifeAuto(g), 'music');
  assert.equal(g.lifeActivity().target, plan.target.def.name);
  work(g, 1);
  assert.equal(g.skills.xp.music, 0);
  g.tickCount += 100;
  work(g, 1);
  const xp = g.skills.xp.music;
  assert.ok(xp > 0);
  g.tickCount += 100;
  work(g, 1);
  assert.ok(g.skills.xp.music > xp);
  g.toggleAutoGather(false);
  assert.equal(activeLifeAuto(g), null);
  assert.equal(g.player.action, null);
});

test('Auto-sell requires confirmation from a labelled preview and stops on the last dish', () => {
  const g = fresh();
  g.hawker.rented = true;
  g.bank.deposit('kaya_toast', 1);
  let opened;
  runQuickAction(g, 'auto:hawkering', { openSkillGuide(id) { opened = id; } });
  assert.equal(opened, 'hawkering');
  assert.equal(g.player.action, null);
  assert.match(lifeAutoPlan(g, 'hawkering').hint, /bag and bank/);
  standBy(g, g.hawker.obj);
  assert.ok(startLifeAuto(g, 'hawkering'));
  work(g, 10);
  assert.equal(g.hawker.served, 1);
  assert.equal(g.bank.count('kaya_toast'), 0);
  assert.ok(g.skills.xp.hawkering > 0);
  assert.equal(activeLifeAuto(g), null);
  assert.ok(lifeAutoPlan(g, 'hawkering').blocked);
});

test('Songbird training uses food and never buys more', () => {
  const g = fresh(), kind = BIRD_BY_ID.zebra_dove;
  g.inventory.add('coins', kind.price + 1000);
  g.songbirds.buy('zebra_dove');
  assert.ok(lifeAutoPlan(g, 'songbirds').blocked);
  g.inventory.add(kind.feed, 1);
  standBy(g, g.songbirds.hooks[0]);
  // The levels a session brings can pay achievements in coins: count those apart.
  let prizes = 0;
  g.bus.on('chat', ({ text }) => { const m = /^Achievement unlocked: .*\(\+([\d,]+) coins\)/.exec(text); if (m) prizes += Number(m[1].replace(/,/g, '')); });
  assert.ok(startLifeAuto(g, 'songbirds'));
  work(g, SESSION_TICKS);
  assert.ok(g.skills.xp.songbirds > 0);
  assert.equal(g.songbirds.sessions, 1);
  assert.equal(g.inventory.count('coins') - prizes, 1000, 'no coins spent on food');
  assert.equal(activeLifeAuto(g), null);
});

test('Auto fly waits out calm weather, consumes a kite at its wear limit and stops', () => {
  const g = fresh();
  g.inventory.add('wau_kucing', 1);
  g.wau.wind = () => 0;
  standBy(g, g.wau.fields[0]);
  assert.ok(startLifeAuto(g, 'wau'));
  work(g, FLIGHT_TICKS + 1);
  assert.equal(g.wau.flights, 0);
  assert.equal(activeLifeAuto(g), 'wau');
  g.wau.wind = () => 1;
  work(g, FLIGHT_TICKS * KITE_FLIGHTS);
  assert.equal(g.wau.flights, KITE_FLIGHTS);
  assert.equal(g.inventory.count('wau_kucing'), 0);
  assert.ok(g.skills.xp.wau > 0);
  assert.equal(activeLifeAuto(g), null);
});

for (const [id, input, target] of [
  ['beekeeping', 'hive_frame', (g) => g.bees.hiveToTend()],
  ['kampong_keeping', 'kampong_feed', (g) => g.keeping.penToTend()],
  ['orchids', 'pigeon_orchid_seedling', (g) => g.orchids.potToTend()],
]) {
  test(id + ' starts real work, waits for growth and can be stopped without consuming more', () => {
    const g = fresh();
    g.inventory.add(input, 1);
    standBy(g, target(g));
    assert.ok(startLifeAuto(g, id));
    work(g, 15);
    assert.ok(g.skills.xp[id] > 0);
    assert.equal(g.inventory.count(input), 0);
    assert.equal(activeLifeAuto(g), id);
    assert.ok(stopLifeAuto(g, id));
    g.inventory.add(input, 1);
    g._autoLifeTick();
    work(g, 15);
    assert.equal(g.inventory.count(input), 1);
    assert.equal(activeLifeAuto(g), null);
  });
}
