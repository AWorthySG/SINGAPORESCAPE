// Overseas raids use the existing street grid, NPC roster and combat clock.
// Only a completed raid enters the expedition book. No raid actors are saved.
import { TICK_MS } from '../config.js';
import { chebyshev } from '../core/utils.js';
import { EXPEDITION_TIERS } from '../data/expeditions.js';
import { SETTLEMENT_RAIDS, raidSettlement } from '../data/townRaids.js';
import { entryIssue, payExpedition } from './expeditions.js';
import { advanceStreet, streetObjective } from './raidObjectives.js';
import { leavePillage, openStreet, preparePillage, tickPillage } from './siege.js';
import { dpsNow } from './statsheet.js';

// The central crossroads and the road south of it are open in all six
// towns. Keep the player, furniture and other inhabitants off the spawn.
const streets = [[-6, 0], [6, 0], [0, 3]];
function streetTile(g, town, district) {
  const [dx, dy] = streets[district];
  for (const [u, v] of [[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1]]) {
    const x = town.x + dx + u, y = town.y + dy + v;
    if (g.world.isBlocked(x, y) || g.world.objectAt(x, y) || (g.player.x === x && g.player.y === y)) continue;
    if (!g.npcsNearTile(x, y, 0).some(n => n.alive)) return { x, y };
  }
  return null;
}

function deploy(g, raid) {
  const { district, place, town, rules, level, dps, life } = raid;
  const at = streetTile(g, town, district);
  if (!at) return false;
  const [id, name] = [place.mini, place.defender, place.boss][district];
  const foe = g.spawnNpc(id, at.x, at.y, { temporary: true, wander: 0 });
  // Retain the silhouette and portrait, never the wild boss’s HP,
  // loot, phases or summons. Scale against one snapshot of the player's kit.
  const { sprite, color, family, race, boss, ability } = foe.def;
  const effectiveHp = Math.max(12, Math.round(dps * [5, 8, 14][district] * rules.hp));
  const hpScale = Math.max(1, Math.ceil(effectiveHp / 100000));
  const maxHp = Math.round(effectiveHp / hpScale);
  const power = Math.max(1, Math.round(level * (.8 + .1 * district + .12 * raid.tier)));
  const maxHit = Math.max(1, Math.round(life * (.08 + .03 * district) * rules.hit / EXPEDITION_TIERS[0].hit));
  foe.def = {
    name, sprite, color, family, race, boss, ability, aoeEvery: 10 - raid.tier, scale: [1.55, 1.4, 2][district],
    level, maxHp, hpScale, attack: power, strength: power, defence: power, maxHit,
    attackable: true, aggressive: true, aggroRange: raid.pillage ? 12 : 4, ignoreLevelGate: true,
    attackSpeed: 5, noDice: true, dropTable: [],
    examine: `Defeat ${name} to secure ${place.districts[district]} in the ${place.name} raid.`,
  };
  foe.townRaid = true;
  foe.champion = false;
  foe.hp = foe.maxHp = maxHp;
  // Keep each opponent’s distinct ground patterns and dodge windows.
  // Leave direct special attacks and scripted wild phases off the streets.
  foe.heavyEvery = district === 2 ? 3 : 4;
  foe.aoeCooldown = 5;
  foe.specialCooldown = foe._mechCd = Infinity;
  raid.foe = foe;
  raid.guardDown = false;
  if (raid.pillage) openStreet(raid);
  raid.objective = streetObjective(raid);
  raid.silencedUntil = 0;
  const order = raid.pillage ? ' and raze ' + raid.structure.def.name : '';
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
    started: g.tickCount, wounds: 0, paid: false, secured: 0, rally: null,
  };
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
  if (deploy(g, raid)) return true;
  stopTownRaid(g, 'No clear street for the sentry. Try again shortly.');
  return false;
}

function onSite(g, raid) {
  return raid.world === g.world && g.world.country === raid.place.country
    && raid.cls === g.jobClass && g.player.alive && g.player.hp > 0
    && !g.pvpScene && !g.arenaDuel && !g.waves?.active && !g.backgroundProgress
    && chebyshev(g.player.x, g.player.y, raid.town.x, raid.town.y) <= 16;
}

function removeFoe(g, foe) {
  if (!foe) return;
  if (g.player.target === foe || g.player.action?.npc === foe) {
    g.player.stop();
    g.player.clearAction();
  }
  if (g.casting?.target === foe) g._cancelCast();
  if (g.queuedAbility?.target === foe || g._queuedAbilityArm?.target === foe) g.cancelQueuedAbility();
  if (g._autoLast === foe) g._autoLast = null;
  if (g.armedCounter?.foe === foe) g.armedCounter = null;
  if (g.interactTarget?.ref === foe) g.interactTarget = null;
  if (g.worldSelection?.ref === foe) g.worldSelection = null;
  g.hazards = g.hazards.filter(h => h.npc !== foe);
  if (foe.alive) foe.die();
  foe.respawnTimer = 0;
  g._npcIndex.sync().remove(new Set([foe]));
}

export function stopTownRaid(g, reason) {
  const raid = g.townRaid;
  if (!raid) return false;
  g.townRaid = null;
  raid.unwatch();
  if (!raid.paid && !raid.guardDown) removeFoe(g, raid.foe);
  if (raid.pillage) leavePillage(g, raid);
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
  if (raid.pillage) tickPillage(g, raid);
  if (raid.guardDown) {
    if (raid.structure.siege.hp === 0) finishStreet(g, raid);
    return;
  }
  if (raid.foe.hp > 0) advanceStreet(g, raid);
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
  return g.attackNpc(raid.foe, { manualLock: true });
}

// Called instead of killNpc's ordinary loot, boss records and quest hooks.
// An old projectile or a second hit from the same swing cannot advance twice.
export function defeatRaidFoe(g, foe) {
  const raid = g.townRaid;
  if (!raid || raid.foe !== foe || !foe.townRaid || !foe.alive || foe.hp !== 0 || raid.paid) return false;
  if (!onSite(g, raid) || !g.hasNpc(foe)) {
    stopTownRaid(g, 'Raid ended outside the town.');
    return false;
  }
  raid.guardDown = true;
  removeFoe(g, foe);
  g._refundRunes(foe);
  g._recoverArrows(foe);
  if (raid.pillage && raid.structure.siege.hp > 0) {
    g.msg('Guard defeated. Raze ' + raid.structure.def.name + ' with the ram or torch.', 'system');
    g.bus.emit('quest');
    return true;
  }
  return finishStreet(g, raid);
}

// Either target can fall first. Advance once both have been defeated.
function finishStreet(g, raid) {
  raid.cleared++;
  if (raid.cleared < 3) {
    raid.district = raid.cleared;
    if (deploy(g, raid)) return true;
    stopTownRaid(g, 'The next street is blocked. Try again shortly.');
    return false;
  }
  raid.elapsed = Math.max(1, g.tickCount - raid.started) * TICK_MS;
  const prize = payExpedition(g, raid);
  stopTownRaid(g, prize ? null : 'Raid ended without a reward.');
  if (prize) g.banner(`<span class="big">${raid.place.name} ${raid.pillage ? 'pillaged' : 'secured'}!</span>${raid.secured}/3 objectives · ${prize.coins} coins + cargo`);
  return !!prize;
}
