// Overseas raids use the existing street grid, NPC roster and combat clock.
// Only a completed raid enters the expedition book. No raid actors are saved.
import { TICK_MS } from '../config.js';
import { chebyshev } from '../core/utils.js';
import { EXPEDITION_TIERS, PILLAGE_KILL_XP_PERCENT } from '../data/expeditions.js';
import { CLASS_SKILL } from '../data/classPassives.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { killXp } from './combat.js';
import { xpText } from './skillset.js';
import { SETTLEMENT_RAIDS, raidSettlement } from '../data/townRaids.js';
import { entryIssue, payExpedition } from './expeditions.js';
import { advanceStreet, streetObjective } from './raidObjectives.js';
import { collapseBuilding, leavePillage, nextBuilding, preparePillage, rememberPillage, tickPillage } from './siege.js';
import { deployResidents, restoreResidents } from './raidResidents.js';
import { rollResidentLoot } from './buildingLoot.js';
import { defenderHealth, deployWatch } from './raidWatch.js';
import { prepareDefence, tickDefence, muster, defenceCleared } from './raidDefence.js';
import { settlementMemory, recordIncident, finishReputation } from './settlementMemory.js';
import { startContract, tickContract, contractDefeat, settleTreasury } from './raidTreasury.js';
import { dpsNow } from './statsheet.js';

// The central crossroads and the road south of it are open in all six
// towns. Keep the player, furniture and other inhabitants off the spawn.
const streets = [[-6, 0], [6, 0], [0, 3]];
function streetTile(g, town, district) {
  const [dx, dy] = streets[district];
  for (let r = 0; r <= 3; r++) {
    for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) {
      if (Math.max(Math.abs(u), Math.abs(v)) !== r) continue;
      const x = town.x + dx + u, y = town.y + dy + v;
      if (g.world.isBlocked(x, y) || g.world.objectAt(x, y) || (g.player.x === x && g.player.y === y)) continue;
      if (!g.hasLivingNpcAt(x, y)) return { x, y };
    }
  }
  return null;
}

function deploy(g, raid) {
  const { district, place, town, rules, level, life } = raid;
  const at = streetTile(g, town, district);
  if (!at) return false;
  const [id, name] = [place.mini, place.defender, place.boss][district];
  const foe = g.spawnNpc(id, at.x, at.y, { temporary: true, wander: 0 });
  // Retain the silhouette and portrait, never the wild boss’s HP,
  // loot, phases or summons. Scale against one snapshot of the player's kit.
  const { sprite, color, family, race, boss, ability } = foe.def;
  const { maxHp, hpScale } = defenderHealth(raid, [13, 20, 34][district], 36);
  const power = Math.max(1, Math.round(level * (1.25 + .15 * district + .18 * raid.tier)));
  const maxHit = Math.max(1, Math.round(life * (.12 + .03 * district) * rules.hit / EXPEDITION_TIERS[0].hit));
  foe.def = {
    name, sprite, color, family, race, boss, ability, aoeEvery: 8 - raid.tier, scale: [1.55, 1.4, 2][district],
    level, maxHp, hpScale, attack: power, strength: power, defence: power, maxHit,
    attackable: true, aggressive: true, aggroRange: raid.pillage ? 14 : 9, ignoreLevelGate: true,
    attackSpeed: 5, noDice: true, dropTable: [],
    examine: `Defeat ${name} to secure ${place.districts[district]} in the ${place.name} raid.`,
  };
  foe.townRaid = true;
  foe.champion = false;
  foe.hp = foe.maxHp = maxHp;
  // Keep each opponent’s distinct ground patterns and dodge windows.
  // Leave direct special attacks and scripted wild phases off the streets.
  foe.heavyEvery = district === 2 ? 2 : 3;
  foe.stepMul = district === 2 ? 1.3 : 1.15;
  foe.target = g.player;
  foe.aoeCooldown = 5;
  foe.specialCooldown = foe._mechCd = Infinity;
  raid.foe = foe;
  raid.guardDown = false;
  raid.objective = streetObjective(raid);
  if (raid.pillage && !g.player.target?.siegeBuilding) nextBuilding(g, raid);
  raid.silencedUntil = 0;
  const post = raid.buildings?.[district];
  const order = post?.siege.active ? ' and raze ' + post.def.name : '';
  g.msg(`${place.name} · ${district + 1}/3 · Defeat ${name}${order} at ${place.districts[district]}.`, 'system');
  const { name: task, instruction, effect } = raid.objective;
  g.msg(`Optional · ${task}. ${instruction} before defeating ${name}. ${effect} and earn bonus cargo on victory.`, 'system');
  g.bus.emit('quest');
  return true;
}

export function startTownRaid(g, place, tier, pillage = false) {
  if (!SETTLEMENT_RAIDS.includes(place) || entryIssue(g, place, tier, pillage) || !(g.player.hp > 0)) return false;
  const raid = {
    place, tier, rules: EXPEDITION_TIERS[tier], cls: g.jobClass, world: g.world,
    town: raidSettlement(g.world, place), pillage, district: 0, cleared: 0, foe: null,
    level: g.fightLevel(), dps: Math.max(1, dpsNow(g).perSec), life: g.maxHp(),
    heat: pillage ? settlementMemory(g, place).heat : 0, residents: [], priority: 0,
    started: g.tickCount, wounds: 0, paid: false, secured: 0, rally: null, defeatedLife: 0,
  };
  prepareDefence(raid);
  const resumeBattle = pillage && g.autoBattle;
  if (pillage && !preparePillage(g, raid)) return false;
  // A pending trip or auto-gather route would immediately lead the player
  // away from the three streets. Normal controls remain available.
  if (g.autoQuest) g.toggleAutoQuest(false, 'you started a town raid.');
  if (g.autoGather) g.toggleAutoGather(false);
  if (g.autoBattle) g.toggleAutoBattle(false);
  g.releaseAttack();
  g.player.stopNow();
  g.player.clearAction();
  g.player.stick = null;
  g.townRaid = raid;
  let hp = g.player.hp;
  raid.unwatch = g.bus.on('hp', () => {
    if (g.player.hp < hp) raid.wounds++;
    hp = g.player.hp;
  });
  if (deploy(g, raid)) {
    startContract(g, raid);
    if (pillage) {
      deployResidents(g, raid);
      deployWatch(g, raid);
      if (resumeBattle) g.toggleAutoBattle(true);
      g.bus.emit('quest');
      g.msg('Pillage · Raze all ' + raid.buildings.length + ' buildings. Defeat the street guards and three waves of reinforcements. Stay within 24 tiles of the square.', 'system');
      if (raid.heat) g.msg('The watch recognises you! Reserves arrive ' + (raid.heat * .6).toFixed(1) + 's earlier with +' + raid.heat * 10 + '% life.', 'combat');
    } else {
      g.msg('Raid · The first two streets call reinforcements when cleared. Defeat them and all three street guards within 16 tiles of the square.', 'system');
    }
    return true;
  }
  stopTownRaid(g, 'No clear street for the sentry. Try again shortly.');
  return false;
}

function onSite(g, raid) {
  return raid.world === g.world && g.world.country === raid.place.country
    && raid.cls === g.jobClass && g.player.alive && g.player.hp > 0
    && !g.pvpScene && !g.arenaDuel && !g.waves?.active && !g.backgroundProgress
    && chebyshev(g.player.x, g.player.y, raid.town.x, raid.town.y) <= (raid.pillage ? 24 : 16);
}

function removeFoe(g, foe, departing = null) {
  if (!foe) return;
  const active = g.townRaid;
  if (g.player.target === foe || g.player.action?.npc === foe) {
    g.player.stop();
    if (active && g.player.action?.combatLock && !g.autoBattle) g._loseCombatLock();
    else g.player.clearAction();
  }
  if (g.casting?.target === foe) g._cancelCast();
  if (g.queuedAbility?.target === foe || g._queuedAbilityArm?.target === foe) g.cancelQueuedAbility();
  if (g._autoLast === foe) g._autoLast = null;
  if (active && g.autoBattle) g._autoRetarget = true;
  if (g._autoResume === foe) g._autoResume = null;
  if (g.player.action?.resumeLock === foe) g.player.action.resumeLock = null;
  if (g._autoFight?.npc === foe) g._autoFight = null;
  if (g.armedCounter?.foe === foe) g.armedCounter = null;
  if (g.interactTarget?.ref === foe) g.interactTarget = null;
  if (g.worldSelection?.ref === foe) g.worldSelection = null;
  if (foe.alive) foe.die();
  foe.respawnTimer = 0;
  if (departing) departing.add(foe);
  else removeFromStreet(g, new Set([foe]));
}

function removeFromStreet(g, departing) {
  if (!departing.size) return;
  if (g.hazards.length) g.hazards = g.hazards.filter(h => !departing.has(h.npc));
  g._npcIndex.sync().remove(departing);
}

export function stopTownRaid(g, reason) {
  const raid = g.townRaid;
  if (!raid) return false;
  finishReputation(g, raid);
  g.townRaid = null;
  raid.unwatch();
  // Release locks and actions individually. Compact the roster and clear
  // the departing actors' ground warnings just once, before locals return.
  const departing = new Set();
  if (!raid.paid && !raid.guardDown) removeFoe(g, raid.foe, departing);
  for (const guard of raid.watch) if (guard.alive) removeFoe(g, guard, departing);
  if (raid.pillage) {
    for (const npc of raid.targets) if (npc.alive) removeFoe(g, npc, departing);
    for (const npc of raid.residents) if (npc.alive) removeFoe(g, npc, departing);
  }
  removeFromStreet(g, departing);
  if (raid.pillage) {
    restoreResidents(g, raid);
    raid.strike = null;
    leavePillage(g, raid);
  }
  // Never send the player hunting wildlife after a win or withdrawal.
  g._lockSearch = null;
  if (g.autoBattle) g.toggleAutoBattle(false);
  if (reason) g.msg(reason, 'system');
  g.bus.emit('quest');
  return true;
}

export function tickTownRaid(g) {
  const raid = g.townRaid;
  if (!raid) return;
  if (!onSite(g, raid) || (!raid.guardDown && (!raid.foe?.alive || !g.hasNpc(raid.foe)))) {
    stopTownRaid(g, 'Raid ended. Return to ' + raid.place.name + ' to try again.');
    return;
  }
  if (raid.paid) return;
  if (raid.watch.some(n => n.alive && !g.hasNpc(n))) return stopTownRaid(g, 'Raid ended. A defender left the settlement.');
  tickDefence(g, raid);
  if (raid.pillage) {
    for (const target of raid.targets) {
      if (!target.alive) continue;
      if (!g.hasNpc(target)) return stopTownRaid(g, 'Raid building unavailable.');
      tickPillage(g, raid, target);
      if (target.hp <= 0) defeatRaidBuilding(g, target);
      if (g.townRaid !== raid) return;
    }
  }
  if (!raid.guardDown && raid.foe.hp > 0) advanceStreet(g, raid);
  tickContract(g, raid);
}

export function goToRaidObjective(g) {
  const raid = g.townRaid;
  if (!raid || raid.paid || raid.objective.done || !onSite(g, raid) ||
      !raid.foe.alive || raid.foe.hp <= 0 || !g.hasNpc(raid.foe)) return false;
  const { x, y } = raid.objective;
  return g.walkTo({ x, y });
}

export function goToRaidFoe(g) {
  const raid = g.townRaid;
  if (!raid || !onSite(g, raid) || !raid.foe?.alive || raid.foe.hp <= 0 || !g.hasNpc(raid.foe)) return false;
  g.worldSelection = null;
  return g.attackNpc(raid.foe, { manualLock: true });
}

export function goToRaidPerson(g, target) {
  const raid = g.townRaid;
  if (!raid || !onSite(g, raid) || !target?.alive || target.hp <= 0 || !g.hasNpc(target)
      || !(raid.residents.includes(target) || raid.watch.includes(target))) return false;
  g.worldSelection = null;
  return g.attackNpc(target, { manualLock: true });
}

export function goToRaidBuilding(g, target = g.townRaid?.buildingTarget) {
  const raid = g.townRaid;
  if (!raid?.pillage || !raid.targets.includes(target)) return false;
  if (!target?.alive || target.hp <= 0 || !onSite(g, raid) || !g.hasNpc(target)) return false;
  g.worldSelection = null;
  return g.attackNpc(target, { manualLock: true });
}

export function defeatRaidBuilding(g, target) {
  const raid = g.townRaid;
  if (!raid?.pillage || !raid.targets.includes(target) || !target.alive || target.hp !== 0 ||
      raid.paid || !target.siegeBuilding.siege?.active || target.siegeBuilding.siege.target !== target) return false;
  if (!onSite(g, raid) || !g.hasNpc(target)) {
    stopTownRaid(g, 'Raid ended outside the settlement.');
    return false;
  }
  removeFoe(g, target);
  g._refundRunes(target);
  g._recoverArrows(target);
  collapseBuilding(g, raid, target);
  recordIncident(g, raid, target);
  muster(g, raid, target.siegeBuilding);
  if (raid.guardDown && !raid.buildings[raid.district].siege.active) return finishStreet(g, raid);
  g.bus.emit('quest');
  return true;
}

// Called instead of killNpc's ordinary loot, boss records and quest hooks.
// An old projectile or a second hit from the same swing cannot advance twice.
export function defeatRaidFoe(g, foe) {
  const raid = g.townRaid;
  if (!raid || !foe?.townRaid || !foe.alive || foe.hp !== 0 || raid.paid) return false;
  const watch = raid.watch.includes(foe);
  const resident = raid.pillage && raid.residents.includes(foe);
  if (!resident && !watch && raid.foe !== foe) return false;
  if (!onSite(g, raid) || !g.hasNpc(foe)) {
    stopTownRaid(g, 'Raid ended outside the town.');
    return false;
  }
  contractDefeat(g, raid, foe);
  // Count each defeated defender once. Structures have their own handler.
  if (raid.pillage) raid.defeatedLife += foe.maxHp * foe.def.hpScale;
  if (!resident && !watch) raid.guardDown = true;
  removeFoe(g, foe);
  g._refundRunes(foe);
  g._recoverArrows(foe);
  if (resident) {
    const drops = rollResidentLoot(foe.npcId, raid.tier);
    raid.lootedResidents++;
    rememberPillage(g, raid);
    if (drops.length) g._autoLoot(drops, foe.x, foe.y, false, foe.name + ' · ' + foe.def.occupation);
    g.bus.emit('quest');
    return true;
  }
  if (watch) {
    g.msg(foe.name + ' defeated.', 'combat');
    if (foe.reinforcement && raid.cleared === 3 && defenceCleared(raid) &&
        (!raid.pillage || raid.razed === raid.buildings.length)) return finishStreet(g, raid);
    g.bus.emit('quest');
    return true;
  }
  if (raid.pillage && raid.buildings[raid.district].siege.active) {
    nextBuilding(g, raid);
    g.msg('Guard defeated. Raze ' + raid.buildings[raid.district].def.name + ' with attacks, skills, a ram or a torch.', 'system');
    g.bus.emit('quest');
    return true;
  }
  return finishStreet(g, raid);
}

// Scaled actors give no per-hit XP. Pay a share of ordinary kill XP only
// after a validated clear, so restarting at the first guard cannot farm XP.
function awardPillageXp(g, raid) {
  const skill = CLASS_SKILL[g.combatMode()] || 'attack';
  const rate = g.combatXpMult() * PILLAGE_KILL_XP_PERCENT / 100;
  const gains = [];
  for (const { skill: id, xp } of killXp(skill, raid.defeatedLife)) {
    const amount = g.skills.addXp(id, xp * rate, 'combat');
    if (amount > 0) gains.push('+' + xpText(amount) + ' ' + SKILL_BY_ID[id].name);
  }
  if (gains.length) g.msg('Pillage XP · ' + gains.join(' · '), 'level');
}

// Either target can fall first. Advance once both have been defeated.
function finishStreet(g, raid) {
  raid.cleared = raid.district + 1;
  if (!raid.pillage) muster(g, raid);
  if (raid.cleared < 3) {
    raid.district = raid.cleared;
    if (deploy(g, raid)) return true;
    stopTownRaid(g, 'The next street is blocked. Try again shortly.');
    return false;
  }
  // All three street guards may fall while outlying buildings still stand.
  // The final collapse can arrive through a torch, splash or direct attack.
  if (raid.pillage && raid.razed < raid.buildings.length) {
    if (!raid.structure?.siege.active) nextBuilding(g, raid);
    g.bus.emit('quest');
    return true;
  }
  if (!defenceCleared(raid)) {
    if (!raid.lastStand) g.msg('Last stand! Defeat all remaining reinforcements to secure the cargo.', 'combat');
    raid.lastStand = true;
    g.bus.emit('quest');
    return true;
  }
  raid.elapsed = Math.max(1, g.tickCount - raid.started) * TICK_MS;
  const prize = payExpedition(g, raid);
  if (prize && raid.pillage && raid.defeatedLife > 0) awardPillageXp(g, raid);
  const reward = prize && settleTreasury(g, raid);
  stopTownRaid(g, prize ? null : 'Raid ended without a reward.');
  if (reward) {
    const victory = raid.place.name + (raid.pillage ? ' pillaged!' : ' secured!');
    const bonus = reward.weekly ? ' · Weekly goal met' : '';
    const haul = prize.coins + ' coins + cargo · +' + reward.seals + (reward.seals === 1 ? ' seal' : ' seals');
    const time = (raid.elapsed / 1000).toFixed(1) + 's' + (prize.record ? ' · New best' : '');
    g.bus.emit('celebration', {
      title: victory + bonus,
      name: reward.name ? 'Mythic ' + reward.name : haul,
      itemId: reward.id || prize.item || 'coins',
      detail: reward.name ? haul : raid.secured + '/3 objectives · ' + time,
    });
  }
  return !!prize;
}
