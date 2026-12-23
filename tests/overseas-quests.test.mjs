import { test } from 'node:test';
import assert from 'node:assert/strict';
import Malaysia from '../src/data/travelMalaysia.js';
import Indonesia from '../src/data/travelIndonesia.js';
import { buildOverseasWorld } from '../src/data/overseasWorld.js';
import { PORT_BY_TOWN } from '../src/data/portResources.js';
import { NPC } from '../src/game/npc.js';
import {
  acceptOverseasQuest, claimOverseasQuest, followOverseasGoal, localBoard, localGiver,
  noteOverseasGather, noteOverseasKill, overseasGoal, readOverseasQuests,
} from '../src/game/overseasQuests.js';

function visit(country) {
  const world = buildOverseasWorld(country, { Malaysia, Indonesia }[country]);
  const xp = {};
  let coins = 0;
  return {
    world, xp, jobClass: 'sniper', player: { x: 0, y: 0, alive: true },
    npcs: world.npcSpawns.map(n => new NPC(n.npcId, n.x, n.y, n.wander, n.opts)),
    inventory: { add(id, n) { assert.equal(id, 'coins'); coins += n; } },
    skills: { addXp(id, n) { xp[id] = (xp[id] || 0) + n; return n; } },
    get coins() { return coins; },
    bus: { emit() {} }, msg() {},
    goToNpc(n) { this.goal = n; return true; },
    goToObject(o) { this.goal = o; return true; },
  };
}

for (const country of ['Malaysia', 'Indonesia']) {
  test(country + ' has two payable local quests per town with real guide destinations', () => {
    const game = visit(country);
    assert.equal(game.world.towns.length, 3);
    for (const { id } of game.world.towns) {
      const { board } = localBoard(game, id);
      const giver = localGiver(game, id);
      assert.equal(giver.name, board.giver);
      assert.equal(giver.wander, 0);
      assert.equal(board.quests.length, 2);
      const local = PORT_BY_TOWN[id];
      assert.equal(board.quests[0].tasks.find(t => t.kind === 'gather').target, local.id);
      assert.ok(board.quests[0].payout.xp[local.node.skill] > 0);
      for (const quest of board.quests) {
        game.player.x = 0;
        assert.equal(acceptOverseasQuest(game, id), false);
        assert.equal(overseasGoal(game, id).target, giver);
        Object.assign(game.player, { x: giver.x - 1, y: giver.y });
        assert.equal(acceptOverseasQuest(game, id), true);
        assert.equal(acceptOverseasQuest(game, id), false);
        assert.equal(claimOverseasQuest(game, id), false);
        for (const task of quest.tasks) {
          assert.equal(followOverseasGoal(game, id), true);
          assert.equal(task.kind === 'hunt' ? game.goal.npcId : game.goal.objId, task.target);
          for (let n = 0; n < task.amount; n++) {
            assert.equal(localBoard(game, id).record.count, n);
            if (task.kind === 'hunt') noteOverseasKill(game, game.goal);
            else noteOverseasGather(game, game.goal);
            game.overseasQuests = readOverseasQuests(JSON.parse(JSON.stringify(game.overseasQuests)));
          }
        }
        assert.equal(localBoard(game, id).ready, true);
        assert.equal(overseasGoal(game).target, giver);
        game.player.x = 0;
        assert.equal(claimOverseasQuest(game, id), false);
        game.player.x = giver.x - 1;
        const coins = game.coins, xp = { ...game.xp };
        assert.ok(claimOverseasQuest(game, id));
        assert.equal(claimOverseasQuest(game, id), false);
        assert.equal(game.coins, coins + quest.payout.coins);
        for (const [skill, amount] of Object.entries(quest.payout.xp)) {
          const key = skill === 'combat' ? 'ranged' : skill;
          assert.equal(game.xp[key], (xp[key] || 0) + amount);
        }
      }
      assert.equal(overseasGoal(game, id), null);
      assert.equal(acceptOverseasQuest(game, id), false);
    }
    assert.equal(overseasGoal(game), null);
  });
}

test('progress is local, ordered and independent of Singapore or a second overseas map', () => {
  const game = visit('Malaysia'), id = 'johor_bahru';
  const giver = localGiver(game, id);
  Object.assign(game.player, { x: giver.x - 1, y: giver.y });
  acceptOverseasQuest(game, id);
  const tree = overseasGoal(game).target;
  assert.equal(tree.objId, 'danga_resak');
  tree.depleted = true;
  assert.notEqual(overseasGoal(game).target, tree);
  tree.depleted = false;
  const thief = game.npcs.find(n => n.npcId === 'my_bakery_binturong' && Math.abs(n.x - giver.x) < 22 && Math.abs(n.y - giver.y) < 22);
  noteOverseasKill(game, thief);
  noteOverseasGather(game, { objId: 'tree', x: tree.x, y: tree.y });
  noteOverseasGather(game, { objId: tree.objId, x: 0, y: 0 });
  const other = visit('Indonesia');
  other.overseasQuests = game.overseasQuests;
  noteOverseasGather(other, tree);
  noteOverseasGather({ ...other, world: {} }, tree);
  assert.equal(localBoard(game, id).record.count, 0);
  for (let i = 0; i < 3; i++) noteOverseasGather(game, tree);
  noteOverseasKill(game, { npcId: thief.npcId, x: thief.x, y: thief.y, temporary: true });
  assert.equal(localBoard(game, id).record.count, 0);
  noteOverseasKill(game, thief);
  assert.equal(localBoard(game, id).record.count, 1);
});

test('save reader drops unknown towns and prevents completed hunts from being claimed again', () => {
  const raw = { nowhere: { active: true }, batam: { cleared: 2, active: true, step: 1, count: 500 } };
  assert.deepEqual(readOverseasQuests(raw), { batam: { cleared: 2, active: false, step: 0, count: 0 } });
  assert.deepEqual(readOverseasQuests(null), {});
});
