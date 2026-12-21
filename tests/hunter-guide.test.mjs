import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getNpc } from '../src/data/npcs.js';
import { goldenMult } from '../src/data/skillhours.js';
import { maxXpFor } from '../src/data/xp.js';
import { Skills } from '../src/game/skillset.js';
import { defaultCulling, onKill } from '../src/game/culling.js';
import { initPlay, xpMult } from '../src/game/playbalance.js';
import {
  hunterSites, hunterSpot, hunterKillXp, readHunterGoal, setHunterGoal,
} from '../src/game/hunterGuide.js';

function spawn(x = 3, level = 4) {
  return { npcId: 'rat', def: { ...getNpc('rat'), level }, spawnX: x, spawnY: 3, x, y: 3, alive: true };
}

function field() {
  const bus = { emit() {} };
  const game = {
    npcs: [spawn()], player: { x: 1, y: 2 },
    world: { zoneAt: x => ({ name: x < 20 ? 'Near' : 'Far' }) },
    bus, skills: new Skills(bus), culling: defaultCulling(), kills: {},
    gameHour: () => 12, equipment: new Map([['cape', 'mosquito_net_cape']]),
    gathering: { xpMult: () => 1.2 }, inventory: { canAdd: () => 0 }, msg() {},
  };
  initPlay(game);
  game.play.rested = 100;
  game.skills.activityBonus = () => 20;
  game.skills.timeMult = skill => goldenMult(skill, game.gameHour()) * xpMult(game) * game.gathering.xpMult(skill);
  return game;
}

test('habitats distinguish regional level and prefer a live target to a nearby respawn', () => {
  const game = field();
  const first = game.npcs[0];
  first.alive = false;
  game.npcs.push(spawn(8), spawn(10, 12), spawn(24), { ...spawn(30), wave: true });
  const sites = hunterSites(game);
  assert.equal(sites.length, 3);
  assert.equal(hunterSpot(game, sites[0]).x, 8);
  game.npcs[1].alive = false;
  first.x = 13;
  const spot = hunterSpot(game, sites[0]);
  assert.equal(spot.live, 0);
  assert.equal(spot.x, first.spawnX);
});

test('preview includes temporary bonuses without spending rested time and stops at the cap', () => {
  const game = field();
  const [site] = hunterSites(game);
  const before = game.skills.xp.hunter;
  const expected = hunterKillXp(game, site.level);
  assert.ok(expected > 0);
  assert.equal(game.play.xpTick, false);
  onKill(game, game.npcs[0]);
  assert.equal(game.skills.xp.hunter - before, expected);
  game.skills.xp.hunter = maxXpFor('hunter', game.skills) - 2;
  assert.ok(setHunterGoal(game, site, 5));
  assert.equal(hunterKillXp(game, site.level), 2);
  onKill(game, game.npcs[0]);
  assert.equal(game.hunterGoal.xp, 2);
  assert.equal(hunterKillXp(game, site.level), 0);
});

test('goals count only eligible defeats across regions once, with no credit for quills or traps', () => {
  const game = field(), [site] = hunterSites(game);
  assert.ok(setHunterGoal(game, site, 5));
  for (const flags of [{ wave: true }, { temporary: true }, { townGuard: true },
    { _spawnOpts: { tamed: true } }, { def: { ...getNpc('rat'), aggressive: true } }]) {
    onKill(game, { ...spawn(), ...flags });
  }
  game.skills.addXp('hunter', 100, 'resource');
  assert.equal(game.hunterGoal.count, 0);
  const before = game.skills.xp.hunter;
  game.culling.quill = 1;
  onKill(game, spawn(25));
  assert.equal(game.hunterGoal.count, 1);
  assert.equal(game.culling.extra.rat, 1);
  for (let i = 0; i < 4; i++) onKill(game, spawn());
  const result = readHunterGoal(game.hunterGoal);
  assert.equal(result.count, 5);
  assert.ok(Math.abs(result.xp - (game.skills.xp.hunter - before)) < 1e-6);
  assert.equal(result.items, 0);
  onKill(game, spawn());
  assert.deepEqual(game.hunterGoal, result);
  assert.equal(readHunterGoal({ ...result, count: 6 }), null);
  assert.equal(readHunterGoal({ ...result, xp: Infinity }), null);
  assert.equal(readHunterGoal({ ...result, id: 'invalid' }), null);
  assert.equal(readHunterGoal(undefined), null);
});

