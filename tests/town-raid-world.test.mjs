import './seed.mjs';
import { finishWaves } from './raid-wave-helper.mjs';
import { raidCampaign, raidCoins } from '../src/game/raidCampaign.js';
import { raidDefenceStatus, raidWavePlan } from '../src/game/raidDefence.js';
import { payRestitution, readSettlementMemory, settlementMemory } from '../src/game/settlementMemory.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { raceOf } from '../src/data/races.js';
import { getItem } from '../src/data/items.js';
import { siegeRoles } from '../src/data/raidDistricts.js';
import { OVERSEAS_RESIDENTS } from '../src/data/overseasResidents.js';
import { BUILDING_LOOT } from '../src/data/buildingLoot.js';
import { RESIDENT_LOOT } from '../src/data/residentLoot.js';
import { defenderHealth } from '../src/game/raidWatch.js';
import { buildingLoot, rollBuildingLoot, residentLoot, rollResidentLoot } from '../src/game/buildingLoot.js';
import { EXPEDITION_TIERS } from '../src/data/expeditions.js';
import { expeditionQuality, expeditionReward } from '../src/data/expeditionRewards.js';
import { orderSiege, readSiegeRuins, refreshRuins, siegeRemaining } from '../src/game/siege.js';
import { SETTLEMENT_RAIDS, TOWN_RAIDS, VILLAGE_RAIDS } from '../src/data/townRaids.js';
import { buildOverseasWorld } from '../src/data/overseasWorld.js';
import Malaysia from '../src/data/travelMalaysia.js';
import Indonesia from '../src/data/travelIndonesia.js';
import { Game } from '../src/game/game.js';
import { prepareCountry, changeCountry } from '../src/game/overseasTravel.js';
import { payExpedition, readExpeditions } from '../src/game/expeditions.js';
import { raidCargo } from '../src/game/raidSupplies.js';
import { startTownRaid, stopTownRaid, defeatRaidFoe, tickTownRaid, goToRaidFoe, goToRaidBuilding, goToRaidPerson } from '../src/game/townRaid.js';

function traveller(country) {
  const g = new Game({ wildTrees: false });
  g.newGame();
  g.chooseClass('knight');
  g.ui = new Proxy({}, { get: () => () => {} });
  const scene = buildOverseasWorld(country, { Malaysia, Indonesia }[country]);
  assert.ok(changeCountry(g, prepareCountry(g, scene)));
  return g;
}

test('pillage increases defender life before compression and pays the extra coins after all bonuses', () => {
  const rules = EXPEDITION_TIERS[0];
  const raid = { dps: 100, rules };
  assert.deepEqual(defenderHealth(raid, 13, 36), { maxHp: 1300, hpScale: 1 });
  raid.pillage = true;
  assert.deepEqual(defenderHealth(raid, 13, 36), { maxHp: 1560, hpScale: 1 });
  assert.deepEqual(defenderHealth(raid, 7.5, 20), { maxHp: 900, hpScale: 1 });
  raid.dps = 1;
  assert.deepEqual(defenderHealth(raid, 7.5, 20), { maxHp: 24, hpScale: 1 });
  raid.dps = 9000;
  assert.deepEqual(defenderHealth(raid, 11, 24), { maxHp: 59400, hpScale: 2 });
  assert.equal(raidCoins({}, 0), 180);
  assert.equal(raidCoins({}, 0, 0, true), 297);
  assert.equal(raidCoins({}, 0, 3, true), 416);
});

function assertStock(stock, tier, preview, roll) {
  const { goods, bonus, chance } = preview;
  assert.equal(chance, .2);
  const base = [...stock.goods, stock.bonus];
  const stacks = [...goods, bonus];
  assert.equal(stacks.length, 3);
  for (const [i, [id, min, extra]] of stacks.entries()) {
    assert.equal(id, base[i][0]);
    assert.ok(Number.isSafeInteger(min) && min > 0);
    assert.ok(Number.isInteger(extra) && extra >= 0 && extra < 100);
    assert.equal(min * 100 + extra, base[i][1] * (tier + 1) * 110);
  }
  assert.deepEqual(roll(() => .99), goods.map(([id, qty]) => [id, qty, 'common']));
  assert.equal(roll(() => .2).length, 2);
  assert.deepEqual(roll(() => 0), stacks.map(([id, qty, extra], i) =>
    [id, qty + Number(extra > 0), i === 2 ? 'rare' : 'common']));
}

test('each building previews its own valid drops and the bonus roll matches the preview on every tier', () => {
  const profiles = new Set();
  for (const place of SETTLEMENT_RAIDS) {
    const { id } = place;
    for (const role of siegeRoles(place)) {
      const normal = buildingLoot(id, role, 0);
      const items = [...normal.goods, normal.bonus].map(([item]) => item);
      assert.equal(new Set(items).size, 3, id + ' ' + role);
      for (const item of items) assert.ok(item !== 'coins' && getItem(item).name);
      profiles.add(items.sort().join('|'));
      for (const tier of EXPEDITION_TIERS.keys()) {
        assertStock(BUILDING_LOOT[id][role], tier, buildingLoot(id, role, tier),
          random => rollBuildingLoot(id, role, tier, random));
      }
    }
  }
  assert.equal(profiles.size, SETTLEMENT_RAIDS.reduce((n, place) => n + siegeRoles(place).length, 0));
  assert.deepEqual(rollBuildingLoot('missing', 'hall', 0), []);
  assert.deepEqual(rollBuildingLoot(TOWN_RAIDS[0].id, 'bank', 0), []);
  assert.deepEqual(rollBuildingLoot(TOWN_RAIDS[0].id, 'street', -1), []);
});

function assertGroundStock(drops, stock) {
  assert.ok(drops.length === 2 || drops.length === 3);
  const stacks = [...stock.goods, stock.bonus];
  for (const [i, drop] of drops.entries()) {
    const [id, min, extra] = stacks[i];
    assert.equal(drop.id, id);
    assert.equal(drop.rarity, i === 2 ? 'rare' : 'common');
    assert.ok(drop.qty === min || (extra > 0 && drop.qty === min + 1));
  }
}

// The guard and any late hit must add nothing to the building drops.
function assertBuildingDrops(g, obj, before) {
  const drops = g.world.groundItems.slice(before);
  assertGroundStock(drops, buildingLoot(obj.portTown, obj.sight, 0));
  for (const d of drops) {
    assert.equal(d.x, obj.x + Math.floor((obj.def.footprint?.[0] || 1) / 2));
    assert.equal(d.y, obj.y + 1);
    assert.ok(d.fromKill && Number.isFinite(d.lootAt));
  }
}

test('each raid takes three distinct streets on the current map and pays once per clear', () => {
  const rewards = new Set();
  for (const country of ['Malaysia', 'Indonesia']) {
    const g = traveller(country), { world, player, npcs } = g;
    for (const place of TOWN_RAIDS.filter(p => p.country === country)) {
      const { x, y } = world.towns.find(t => t.id === place.id);
      Object.assign(player, { x, y, tx: x, ty: y, fx: x, fy: y });
      const item = expeditionReward(place.id), count = npcs.length;
      rewards.add(item);
      assert.equal(startTownRaid(g, place, 1), false);
      for (const tier of EXPEDITION_TIERS.keys()) {
        const q = expeditionQuality(tier);
        const cargo = raidCargo(place, tier);
        const before = cargo.map(([id]) => g.inventory.count(id));
        const gear = g.inventory.countQ(item, q);
        for (let pass = 1; pass <= 2; pass++) {
          assert.ok(startTownRaid(g, place, tier));
          const raid = g.townRaid;
          assert.equal(startTownRaid(g, place, tier), false);
          for (const [district, [dx, dy]] of [[-6, 0], [6, 0], [0, 3]].entries()) {
            const { foe } = raid;
            assert.equal(g.world, world);
            assert.equal(g.player, player);
            assert.equal(raid.district, district);
            assert.equal(npcs.length, count + 1);
            assert.equal(world.isBlocked(foe.x, foe.y), false);
            assert.equal(foe.x, x + dx);
            assert.equal(foe.y, y + dy);
            assert.ok(foe.temporary && foe.townRaid && !foe.def.summit);
            assert.equal(foe.def.level, g.fightLevel());
            assert.equal(g.combatXpMult(foe), 0);
            assert.equal(defeatRaidFoe(g, foe), false);
            assert.equal(payExpedition(g, raid), null);
            foe.target = player;
            player.setAction({ type: 'attack', npc: foe });
            foe.takeDamage(foe.hp);
            g.killNpc(foe);
            assert.equal(g.hasNpc(foe), false);
            assert.equal(defeatRaidFoe(g, foe), false);
            assert.equal(player.target, null);
          }
          finishWaves(g);
          assert.equal(g.townRaid, null);
          assert.equal(world.groundItems.length, 0);
          assert.equal(npcs.length, count);
          assert.equal(payExpedition(g, raid), null);
          assert.equal(g.expeditions[place.id][tier].wins, pass);
          assert.equal(g.inventory.countQ(item, q), gear + 1);
          for (const [i, [id, qty]] of cargo.entries()) assert.equal(g.inventory.count(id), before[i] + pass * qty);
        }
      }
      assert.equal(g.kills[place.boss[0]] || 0, 0);
      assert.equal(g.bossKills, 0);
    }
  }
  assert.equal(rewards.size, TOWN_RAIDS.length);
});

test('leaving, dying or cancelling removes targets and prevents stale hits paying out', () => {
  const g = traveller('Malaysia'), place = TOWN_RAIDS[0];
  const { x, y } = g.player;
  for (const action of ['cancel', 'retreat', 'dead', 'return']) {
    Object.assign(g.player, { x, y, tx: x, ty: y, hp: g.maxHp() });
    assert.ok(startTownRaid(g, place, 0));
    const { foe } = g.townRaid;
    assert.ok(goToRaidFoe(g));
    assert.equal(g.player.action.npc, foe);
    g.hazards.push({ npc: foe });
    if (action === 'cancel') stopTownRaid(g, 'Cancelled');
    if (action === 'retreat') g.player.x += 17;
    if (action === 'dead') g.player.hp = 0;
    if (action === 'return') assert.ok(changeCountry(g));
    tickTownRaid(g);
    assert.equal(g.townRaid, null);
    assert.equal(g.hazards.some(h => h.npc === foe), false);
    assert.equal(g.player.target, null);
    assert.equal(foe.alive, false);
    assert.equal(g.hasNpc(foe), false);
    assert.equal(defeatRaidFoe(g, foe), false);
    assert.equal(g.expeditions?.[place.id], undefined);
  }
});

test('the three optional street objectives apply once and only pay on victory', () => {
  const g = traveller('Malaysia'), place = TOWN_RAIDS[0];
  const visit = ({ x, y }) => {
    Object.assign(g.player, { x, y, tx: x, ty: y, fx: x, fy: y });
    g.tickCount++;
    tickTownRaid(g);
  };
  const finishStreet = () => {
    const { foe } = g.townRaid;
    foe.takeDamage(foe.hp);
    g.killNpc(foe);
  };
  const bonus = raidCargo(place, 0, 3);
  const before = bonus.map(([id]) => g.inventory.count(id));
  const coins = g.inventory.count('coins');
  assert.ok(startTownRaid(g, place, 0));
  const raid = g.townRaid;
  const other = { npc: {} };
  g.hazards.push(other, { npc: raid.foe });
  visit(raid.objective);
  visit(raid.objective);
  assert.equal(raid.secured, 1);
  assert.deepEqual(g.hazards, [other]);
  finishStreet();

  const original = raid.foe.def.defence;
  visit(raid.objective);
  assert.equal(raid.secured, 1);
  visit(raid.objective);
  assert.equal(raid.secured, 2);
  assert.equal(raid.foe.def.defence, Math.max(1, Math.round(original * .65)));
  finishStreet();

  const boss = raid.foe, wild = g.npcs.find(n => n.npcId === boss.npcId && n !== boss);
  const originalMove = wild.def.ability;
  boss.hp = Math.floor(boss.maxHp / 2);
  visit(raid.objective);
  assert.equal(raid.rally, 'Chain sweep');
  assert.notEqual(boss.def.ability, originalMove);
  assert.equal(wild.def.ability, originalMove);
  visit(raid.town);
  assert.equal(raid.objective.entered, null);
  visit(raid.objective);
  visit(raid.objective);
  assert.equal(raid.secured, 2);
  visit(raid.objective);
  assert.equal(raid.secured, 3);
  assert.ok(boss.stunTicks > 0);
  assert.deepEqual(bonus.map(([id]) => g.inventory.count(id)), before);
  finishStreet();
  finishWaves(g);
  assert.equal(g.inventory.count('coins') - coins, Math.round(1.6 * EXPEDITION_TIERS[0].coins));
  for (const [i, [id, qty]] of bonus.entries()) assert.equal(g.inventory.count(id) - before[i], qty);
  assert.equal(readExpeditions(g.expeditions)[place.id][0].secured, 3);
  assert.equal(payExpedition(g, raid), null);
});

test('pillage accepts either attack order, pays once and leaves temporary ruins', () => {
  for (const country of ['Malaysia', 'Indonesia']) {
    const g = traveller(country), { world, player } = g;
    for (const place of [...TOWN_RAIDS, ...VILLAGE_RAIDS].filter(p => p.country === country)) {
      const { x, y } = (place.port ? world.villages : world.towns).find(t => t.id === place.id);
      const stand = (x, y) => Object.assign(player, { x, y, tx: x, ty: y, fx: x, fy: y });
      stand(x, y);
      const coins = g.inventory.count('coins');
      const prize = raidCoins(g, 0, 0, true);
      if (place.port) assert.equal(startTownRaid(g, place, 0), false);
      assert.ok(startTownRaid(g, place, 0, true), place.id);
      const raid = g.townRaid;
      assert.equal(raid.targets.length, place.port ? 9 : 23);
      assert.equal(raid.watch.length, 3);
      assert.equal(raid.residents.length, place.port ? 3 : 6);
      assert.ok(raid.residents.every(n => n.attackable && n.raidResident));
      const locals = raid.locals.slice();
      assert.ok(raid.watch.every(n => n.attackable && raceOf(n.def, n.npcId) === 'humanoid'));
      assert.ok(raid.targets.every(n => n.attackable && n.siegeBuilding.siege.target === n));
      for (let i = 0; i < 3; i++) {
        const { structure, foe, buildingTarget } = raid;
        const before = world.groundItems.length;
        assert.equal(raid.district, i);
        assert.equal(structure.siege.hp, 100);
        const defeat = () => { foe.takeDamage(foe.hp); g.killNpc(foe); };
        if (i !== 1) defeat();
        assert.equal(payExpedition(g, raid), null);
        stand(structure.x + 1, structure.y + 1);
        assert.ok(orderSiege(g, i === 1 ? 'ram' : 'torch'));
        for (let step = 0; step < 15 && structure.siege.hp; step++) {
          g.resolvePlayerAction();
          g.tickCount++;
          tickTownRaid(g);
        }
        assert.equal(structure.siege.hp, 0);
        if (i === 1) {
          assert.ok(foe.stunTicks > 0);
          defeat();
        }
        assert.equal(g.killNpc(buildingTarget), false);
        assertBuildingDrops(g, structure, before);
      }
      assert.equal(g.townRaid, raid);
      assert.equal(payExpedition(g, raid), null);
      // Outlying businesses are independent, including when a skill
      // destroys several buildings in an order other than the HUD order.
      for (const target of raid.targets.slice(3).reverse()) {
        const before = world.groundItems.length;
        target.takeDamage(target.hp);
        g.killNpc(target);
        assertBuildingDrops(g, target.siegeBuilding, before);
        assert.equal(g.killNpc(target), false);
      }
      const beforeXp = g.skills.xp.attack;
      finishWaves(g);
      assert.equal(g.townRaid, null);
      assert.ok(g.skills.xp.attack > beforeXp);
      assert.ok(raid.watch.every(n => !g.hasNpc(n)));
      assert.ok(locals.every(n => g.hasNpc(n) && !n.attackable));
      assert.equal(payExpedition(g, raid), null);
      assert.equal(g.inventory.count('coins'), coins + prize);
      assert.equal(readExpeditions(g.expeditions)[place.id][0].wins, 1);
      assert.deepEqual(readSiegeRuins(g.siegeRuins)[place.id].fallen, siegeRoles(place));
      assert.ok(siegeRemaining(g, place.id));
      assert.equal(startTownRaid(g, place, 0, true), false);
      g.siegeRuins[place.id].until = Date.now() + 30000;
      refreshRuins(g, true);
      assert.ok(raid.buildings.every(b => b.siege.rebuilding));
      g.siegeRuins[place.id].until = Date.now() - 1;
      refreshRuins(g, true);
      assert.ok(raid.buildings.every(b => !b.siege));
    }
  }
});

test('a town building takes repeated basic attacks and a village building takes an aimed class skill', () => {
  for (const place of [TOWN_RAIDS[0], VILLAGE_RAIDS.find(v => v.country === 'Indonesia')]) {
    const g = traveller(place.country), { player, world } = g;
    g.ui = null; // The travel stub would make the skill release think a modal is open.
    const stand = (x, y) => Object.assign(player, { x, y, tx: x, ty: y, fx: x, fy: y });
    const centre = (place.port ? world.villages : world.towns).find(t => t.id === place.id);
    stand(centre.x, centre.y);
    const count = g.npcs.length, xp = { ...g.skills.xp }, coins = g.inventory.count('coins');
    const drops = world.groundItems.length;
    assert.ok(startTownRaid(g, place, 0, true));
    const raid = g.townRaid, { buildingTarget: target, structure, foe } = raid;
    assert.equal(target.siegeBuilding, structure);
    assert.equal(raceOf(target.def, target.npcId), 'construct');
    assert.equal(g.combatXpMult(target), 0);
    const defeatGuard = () => { foe.takeDamage(foe.hp); g.killNpc(foe); };
    if (place.port) defeatGuard();
    stand(target.x, target.y + 1);
    player.attackCooldown = 2;
    assert.ok(goToRaidBuilding(g));
    assert.equal(player.action.type, 'attack');
    assert.equal(player.target, target);
    if (place.port) {
      // Aim at the left corner of the market, outside the cone of a
      // single-tile actor. Finish a burning building before its next burn.
      structure.siege.burning = true;
      target.takeDamage(target.hp - 1);
      const dir = { x: -2 / Math.sqrt(5), y: -1 / Math.sqrt(5) };
      const aim = g.previewSkill('lance_thrust', dir, 1);
      assert.equal(aim.foe, target);
      g.releaseSkill('lance_thrust', aim);
      assert.ok(g.abilityCd.lance_thrust > 0);
      assert.equal(target.hp, 0);
      assert.equal(structure.siege.burning, false);
      g.tickCount++;
      tickTownRaid(g);
    }
    // The town building falls to basic attacks alone.
    for (let beat = 0; beat < 180 && target.alive; beat++) g._combatBeat();
    assert.equal(target.alive, false);
    assert.equal(g.hasNpc(target), false);
    assert.equal(structure.siege.hp, 0);
    assert.equal(raid.razed, 1);
    if (!place.port) {
      assert.equal(raid.district, 0);
      assert.ok(foe.alive && foe.stunTicks > 0);
      defeatGuard();
    }
    assert.equal(raid.district, 1);
    assert.notEqual(raid.buildingTarget, target);
    assert.equal(g.npcs.filter(n => n.siegeBuilding).length, raid.targets.length - 1);
    assert.deepEqual(g.skills.xp, xp);
    assert.equal(g.kills[target.npcId] || 0, 0);
    assert.equal(g.inventory.count('coins'), coins);
    assert.equal(g.killNpc(target), false);
    assertBuildingDrops(g, structure, drops);
    stopTownRaid(g);
    assert.equal(g.npcs.length, count);
    assert.equal(g.npcs.some(n => n.siegeBuilding), false);
  }
});

test('leaving a siege keeps only fallen buildings and preserves the regular town raid', () => {
  const g = traveller('Malaysia'), place = TOWN_RAIDS[0];
  assert.ok(startTownRaid(g, place, 0, true));
  const raid = g.townRaid;
  raid.structure.siege.burning = true;
  for (let i = 0; i < 13; i++) { g.tickCount++; tickTownRaid(g); }
  assertBuildingDrops(g, raid.buildings[0], 0);
  const kept = g.world.groundItems.map(d => [d.id, g.inventory.count(d.id) + d.qty]);
  stopTownRaid(g);
  g.tickCount += 2;
  g.collectLoot();
  assert.equal(g.world.groundItems.length, 0);
  for (const [id, qty] of kept) assert.equal(g.inventory.count(id), qty);
  assert.equal(g.siegeRuins[place.id].count, 1);
  assert.equal(g.expeditions?.[place.id], undefined);
  assert.ok(startTownRaid(g, place, 0));
  stopTownRaid(g);
});

test('leaving the country immediately after a collapse keeps loose building loot exactly once', () => {
  const g = traveller('Malaysia'), place = TOWN_RAIDS[0];
  assert.ok(startTownRaid(g, place, 0, true));
  const { world, townRaid: { buildingTarget, structure } } = g;
  buildingTarget.takeDamage(buildingTarget.hp);
  g.killNpc(buildingTarget);
  assertBuildingDrops(g, structure, 0);
  const kept = world.groundItems.map(d => [d.id, g.inventory.count(d.id) + d.qty]);
  assert.ok(changeCountry(g));
  assert.equal(world.groundItems.length, 0);
  assert.equal(g.killNpc(buildingTarget), false);
  for (const [id, qty] of kept) assert.equal(g.inventory.count(id), qty);
  assert.equal(g.expeditions?.[place.id], undefined);
});

test('Auto Battle stays on the chosen pillage target and follows the remaining objective', () => {
  const g = traveller('Malaysia');
  g.ui = null;
  assert.ok(startTownRaid(g, TOWN_RAIDS[0], 0, true));
  const raid = g.townRaid, { buildingTarget, foe } = raid;
  g.worldSelection = { kind: 'npc', ref: buildingTarget, at: g.playMs };
  g.toggleAutoBattle(true);
  g._engageAutoPick();
  assert.equal(g.player.target, buildingTarget);
  assert.equal(g._autoSwitchFight(buildingTarget), false);
  buildingTarget.takeDamage(1);
  const hp = buildingTarget.hp;
  buildingTarget.target = g.player;
  buildingTarget.tick(g);
  assert.equal(buildingTarget.target, null);
  assert.equal(buildingTarget.hp, hp);
  buildingTarget.takeDamage(hp);
  g.killNpc(buildingTarget);
  assert.equal(raid.razed, 1);
  g._engageAutoPick();
  assert.equal(g.player.target, foe);
  foe.takeDamage(foe.hp);
  g.killNpc(foe);
  assert.equal(raid.district, 1);
  g._engageAutoPick();
  assert.equal(g.player.target, raid.foe);
  raid.foe.takeDamage(raid.foe.hp);
  g.killNpc(raid.foe);
  g._engageAutoPick();
  assert.equal(g.player.target, raid.buildingTarget);
  stopTownRaid(g);
  assert.equal(g.autoBattle, false);
  assert.equal(g.player.target, null);
  assert.equal(g.npcs.some(n => n.townRaid), false);
});


test('buildings first, human patrols and out-of-order ruins are independent of street progress', () => {
  const g = traveller('Malaysia'), place = TOWN_RAIDS[0];
  g.ui = null;
  assert.ok(startTownRaid(g, place, 0, true));
  const raid = g.townRaid;
  raid.priority = 1;
  g.toggleAutoBattle(true);
  g._engageAutoPick();
  assert.ok(g.player.target?.siegeBuilding);
  const scout = raid.watch[1];
  scout.takeDamage(scout.hp);
  g.killNpc(scout);
  assert.equal(raid.guardDown, false);
  assert.equal(raid.district, 0);
  const market = raid.targets.find(n => n.siegeBuilding.sight === 'market');
  assert.equal(g._raidPick({ kind: 'obj', ref: market.siegeBuilding }).ref, market);
  market.takeDamage(market.hp);
  g.killNpc(market);
  assert.equal(raid.razed, 1);
  assert.ok(raid.targets[0].alive);
  stopTownRaid(g);
  assert.deepEqual(readSiegeRuins(g.siegeRuins)[place.id].fallen, ['market']);
  const old = { [place.id]: { count: 2, until: Date.now() + 30000 } };
  assert.deepEqual(readSiegeRuins(old)[place.id].fallen, ['street', 'hall']);
  assert.equal(g.npcs.some(n => n.townRaid), false);
});


test('occupation drops match every resident and scale with difficulty', () => {
  for (const [id, person] of Object.entries(OVERSEAS_RESIDENTS)) {
    assert.ok(person.occupation && person.settlement);
    const stock = residentLoot(id, 0);
    assert.equal(stock.chance, .2);
    assert.equal(stock.goods.length, 2);
    for (const [item, qty] of [...stock.goods, stock.bonus]) {
      assert.ok(getItem(item).name && Number.isSafeInteger(qty) && qty > 0);
    }
    for (const tier of EXPEDITION_TIERS.keys()) {
      assertStock(RESIDENT_LOOT[id], tier, residentLoot(id, tier), random => rollResidentLoot(id, tier, random));
    }
  }
});

test('residents only change for the local pillage, pay once and return to work', () => {
  const g = traveller('Malaysia'), place = TOWN_RAIDS[0];
  g.ui = null;
  const local = g.npcs.find(n => n.npcId === place.id + '_shop');
  const other = g.npcs.find(n => n.npcId === 'village_melaka_potter');
  assert.ok(startTownRaid(g, place, 0));
  assert.ok(g.hasNpc(local) && !local.attackable);
  stopTownRaid(g);
  assert.ok(startTownRaid(g, place, 0, true));
  const raid = g.townRaid;
  assert.ok(g.hasNpc(other) && !other.attackable);
  assert.ok(!g.hasNpc(local));
  raid.priority = 2;
  assert.ok(g._autoPickTarget().raidResident);
  const target = raid.residents.find(n => n.npcId === local.npcId);
  assert.ok(goToRaidPerson(g, target));
  target.takeDamage(target.hp * 2);
  assert.ok(g.killNpc(target));
  const items = g.world.groundItems;
  const first = items.length;
  assertGroundStock(items, residentLoot(target.npcId, 0));
  assert.equal(raid.defeatedLife, target.maxHp * target.def.hpScale);
  assert.equal(g.killNpc(target), false);
  assert.equal(items.length, first);
  assert.equal(raid.lootedResidents, 1);
  assert.equal(raid.razed, 0);
  assert.equal(raid.guardDown, false);
  stopTownRaid(g);
  assert.equal(goToRaidPerson(g, target), false);
  assert.ok(g.hasNpc(local) && !local.attackable && local.def.shop === 'general');
  assert.ok(readSiegeRuins(g.siegeRuins)[place.id].residentLoot);
  assert.equal(startTownRaid(g, place, 0, true), false);
  assert.ok(changeCountry(g));
  assert.equal(items.length, 0);
});

test('a local alarm brings a guard, protection breaks on stun and restitution stays local', () => {
  const g = traveller('Malaysia'), place = TOWN_RAIDS[0];
  assert.ok(startTownRaid(g, place, 0, true));
  const raid = g.townRaid;
  const [person, second] = raid.residents;
  const guard = raid.watch[0];
  for (const n of raid.watch) n.stunTicks = 2;
  Object.assign(guard, { x: person.x + 1, y: person.y, stunTicks: 0 });
  const hp = person.hp;
  person.takeDamage(0);
  assert.equal(raidDefenceStatus(g, raid).caller, null);
  person.takeDamage(4);
  assert.equal(guard.respondingTo, person);
  assert.equal(guard.target, g.player);
  assert.equal(person.protectedBy, guard);
  assert.equal(person.hp, hp - 2);
  assert.equal(raidDefenceStatus(g, raid).caller, person);
  guard.stunTicks = 3;
  person.takeDamage(4);
  assert.equal(person.hp, hp - 6);
  assert.equal(settlementMemory(g, place).heat, 1);
  second.takeDamage(2);
  assert.equal(settlementMemory(g, place).heat, 2);
  assert.equal(settlementMemory(g, TOWN_RAIDS[1]).heat, 0);
  g.inventory.add('coins', 1000);
  assert.equal(payRestitution(g, place), false);
  stopTownRaid(g);
  g.settlementMemory = readSettlementMemory(g.settlementMemory);
  const before = g.inventory.count('coins');
  const { bounty, witness } = settlementMemory(g, place);
  assert.equal(witness, person.name);
  assert.ok(payRestitution(g, place));
  assert.equal(payRestitution(g, place), false);
  assert.equal(g.inventory.count('coins'), before - bounty);
  assert.equal(settlementMemory(g, place).heat, 0);
  person.takeDamage(5);
  assert.equal(settlementMemory(g, place).heat, 0);
});

test('withdrawal retires the street in one pass and leaves unrelated hazards and residents intact', () => {
  const g = traveller('Indonesia');
  assert.ok(startTownRaid(g, TOWN_RAIDS[3], 0, true));
  const { residents, watch, targets, locals } = g.townRaid;
  const saved = [...locals];
  const other = { npc: {} };
  g.hazards.push(other, { npc: watch[0] }, { npc: residents[0] }, { npc: targets[0] });
  const index = g._npcIndex, remove = index.remove.bind(index);
  let passes = 0;
  index.remove = gone => { passes++; remove(gone); };
  stopTownRaid(g);
  assert.equal(passes, 1);
  assert.deepEqual(g.hazards, [other]);
  assert.ok(saved.every(n => g.hasNpc(n)));
  assert.ok(!g.npcs.some(n => n.townRaid));
});

test('watchtower loss delays the pending wave and withdrawal cancels all arrivals', () => {
  const g = traveller('Indonesia'), place = TOWN_RAIDS[3];
  g.ui = null;
  assert.ok(startTownRaid(g, place, 0, true));
  const raid = g.townRaid;
  const raze = n => { n.takeDamage(n.hp); assert.ok(g.killNpc(n)); };
  const tower = raid.targets.find(n => n.siegeBuilding.sight === 'watchtower');
  const [first] = raidWavePlan(place, 0, true);
  for (const target of raid.targets.filter(n => n !== tower).slice(0, first.at)) raze(target);
  const due = raid.defence.queue[0].due;
  raze(tower);
  assert.equal(raid.defence.queue[0].due, due + 5);
  g.tickCount = due;
  tickTownRaid(g);
  assert.equal(raidDefenceStatus(g, raid).remaining, 0);
  g.tickCount += 5;
  tickTownRaid(g);
  const reserve = raidDefenceStatus(g, raid).priority;
  assert.ok(reserve.reinforcement);
  assert.equal(g._autoPickTarget(), reserve);
  assert.ok(goToRaidPerson(g, reserve));
  stopTownRaid(g);
  g.tickCount += 50;
  tickTownRaid(g);
  assert.ok(!g.hasNpc(reserve) && !g.npcs.some(n => n.townRaid));
  assert.equal(raidCampaign(g).marks, 0);
});

test('campaign marks count each tier once, with old village wins proving a pillage', () => {
  const row = { wins: 17, best: 1, clean: false };
  const g = { expeditions: readExpeditions({
    [TOWN_RAIDS[0].id]: [row, { ...row, pillaged: true }],
    [VILLAGE_RAIDS[0].id]: [row],
  }) };
  const campaign = raidCampaign(g);
  assert.equal(campaign.maximum, 96);
  assert.equal(campaign.marks, 5);
  assert.equal(campaign.rank.bonus, 5);
  assert.equal(raidCoins(g, 3), EXPEDITION_TIERS[3].coins * 1.8);
});
