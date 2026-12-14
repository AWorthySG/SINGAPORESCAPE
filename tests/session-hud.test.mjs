import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UI } from '../src/ui/ui.js';
import { drawHud } from '../src/ui/uifx.js';
import { whatNext } from '../src/game/whatnext.js';

function frames(t) {
  const queue = [];
  const before = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = fn => queue.push(fn);
  t.after(() => {
    if (before) globalThis.requestAnimationFrame = before;
    else delete globalThis.requestAnimationFrame;
  });
  return {
    queue,
    next() { for (const draw of queue.splice(0)) draw(); },
    finish() {
      for (let i = 0; i < 50 && queue.length; i++) this.next();
      assert.equal(queue.length, 0);
    },
  };
}

test('inventory accumulates slot changes through replay, including a pre-switch frame', t => {
  const f = frames(t), ui = new UI({}), patches = [];
  ui._patchBagAmounts = slots => { patches.push([...slots]); return true; };
  ui._scheduleEquipBestBar = () => {};
  ui._refreshModalIfOpen = () => {};
  ui.scheduleInventory(1);
  ui.holdReplayDraws();
  f.next();
  ui.scheduleInventory(2);
  ui.scheduleInventory(1);
  f.next();
  assert.deepEqual(patches, []);
  ui.releaseReplayDraws();
  f.finish();
  assert.deepEqual(patches, [[1, 2]]);
  let rebuilt = 0;
  ui.renderInventory = () => rebuilt++;
  ui.game.backgroundProgress = true;
  ui.scheduleInventory(3);
  ui.scheduleInventory();
  ui.game.backgroundProgress = false;
  ui.releaseReplayDraws();
  f.finish();
  assert.equal(rebuilt, 1);
  assert.equal(patches.length, 1);
});

test('critical HUD comes first, secondary work survives another switch without repeating', t => {
  const f = frames(t), ui = new UI({}), seen = [];
  ui.holdReplayDraws();
  for (let i = 0; i < 18; i++) ui._soon('row-' + i, () => seen.push(i));
  ui._soon('hp', () => seen.push('stale'));
  ui._soon('hp', () => seen.push('hp'));
  ui._coalesce('abilities', () => seen.push('controls'));
  assert.equal(f.queue.length, 0);
  ui.releaseReplayDraws();
  f.next();
  assert.deepEqual(seen.slice(0, 2), ['hp', 'controls']);
  assert.ok(seen.length <= 8);
  const count = seen.length;
  ui.holdReplayDraws();
  f.next();
  assert.equal(seen.length, count);
  ui.releaseReplayDraws();
  f.finish();
  assert.deepEqual(seen.slice(2), Array.from({ length: 18 }, (_, i) => i));
});

test('measure a nested HUD draw once and keep a second-window snapshot separate from the queue', t => {
  const f = frames(t), samples = [], seen = [];
  const ui = new UI({ performanceStats: { hud: ms => samples.push(ms) } });
  for (const key of ['renderAutoBattle', 'updateBossBar', 'renderAbilities', 'renderPrayer', 'renderSpec']) {
    ui[key] = () => drawHud(ui, () => seen.push(key));
  }
  ui.holdReplayDraws();
  ui._soon('bag', () => seen.push('bag'));
  ui.renderBackgroundControls();
  assert.deepEqual(seen, ['renderAutoBattle', 'updateBossBar', 'renderAbilities', 'renderPrayer', 'renderSpec']);
  assert.equal(samples.length, 1);
  ui.releaseReplayDraws();
  f.finish();
  assert.equal(seen.at(-1), 'bag');
  assert.equal(samples.length, 2);
  assert.ok(samples.every(ms => Number.isFinite(ms) && ms >= 0));
});

test('folded or unselected rows skip guides and pointers, visible rows follow progress and moving targets', () => {
  const reads = [];
  const g = {
    tickCount: 0, player: { x: 0, y: 0 },
    npcs: [{ npcId: 'rat', alive: true, x: 10, y: 0 }],
    bounties: { list: [{ id: 'rat', name: 'Rat', have: 1, need: 4 }] },
    quests: { pest_control: { state: 'active', kills: 1 }, pillars: { state: 'active' } },
    questGuide(id) { reads.push(id); return { kind: 'hunt', text: 'Slay rats' }; },
  };
  const ui = new UI(g);
  ui.el.tracker = { classList: { toggle() {} } };
  ui._trkChoices = new Set(['quest:pest_control']);
  ui._trkFolded = true;
  ui.renderTracker();
  assert.deepEqual(reads, []);
  assert.equal(ui._trkIdx, undefined);
  assert.match(ui.el.tracker.innerHTML, /1 objective/);
  ui._trkFolded = false;
  ui.renderTracker();
  assert.deepEqual(reads, ['pest_control']);
  assert.match(ui.el.tracker.innerHTML, /1\/8 rats/);
  assert.equal(ui._trkIdx, undefined);
  g.tickCount++;
  ui.renderTracker(true);
  assert.equal(reads.length, 1);
  g.quests.pest_control.kills++;
  ui._trkInputsChanged = true;
  ui.renderTracker(true);
  assert.match(ui.el.tracker.innerHTML, /2\/8 rats/);
  ui._trkChoices = new Set(['bounty:rat']);
  ui.renderTracker();
  assert.match(ui.el.tracker.innerHTML, /10m/);
  g.npcs[0].x = 14;
  ui.renderTracker(true);
  assert.match(ui.el.tracker.innerHTML, /14m/);
  g.player.x = 12;
  ui.renderTracker(true);
  assert.match(ui.el.tracker.innerHTML, /here/);
  assert.equal(reads.length, 2);
});

test('a resume goal on the tracker skips further searches', () => {
  const g = {
    jobClass: 'rogue', player: {}, currentZoneName: 'Bugis', resumeTask: { kind: 'quest', id: 'pest_control' },
    questGuide: () => ({ text: 'Slay rats' }),
    get inventory() { throw new Error('Unneeded upgrade search'); },
  };
  assert.equal(whatNext(g, 1)[0].kind, 'resume');
});
