// Mercenaries: the Merchant hires fighters with coins, up to MAX_MERCS at a
// time (an unlimited crowd let a rich Merchant out-damage every other class
// many times over). Each one follows the Merchant's orders for 90 seconds,
// throws coins within allyReach and then heads home. Their hits train Ranged.
// Monsters don't fight back against mercenaries: the Merchant pays them to
// take no risks.
// A-Worthlings: every time the Merchant attacks there is a 25% chance a
// mirror image of the Merchant appears. It throws coins like a mercenary, hitting
// for a quarter of the Merchant's own damage, and stays for good. Each of its
// swings has a 25% chance to split off a smaller A-Worthling (up to MAX_FOLLOWERS). Every A-Worthling, big or small, never misses and rolls
// its hit like the Merchant does, between a quarter of and its full 25% share of the Merchant's max hit.
import { takesSecondaryHit } from './volleys.js';
import { chebyshev, randInt } from '../core/utils.js';
import { impactCue } from '../audio/impactProfile.js';
import { TICK_MS, COMBAT_BEAT_MS } from '../config.js';
import { autoAttackPower } from './attackPace.js';
import { classDamageFactor } from './classDamage.js';
import { combatXpRanged, playerAttackVsNpc, playerRangedVsNpc, critChance, critMultiplier, CRIT_MULT, MEGA_CRIT_MULT, MEGA_CRIT_CHANCE, WEAPON_DMG_MULT, weaponDmgMult, CLASS_POWER } from './combat.js';

export const MERC_TICKS = 150;            // 90 seconds at 0.6s a tick
export const FOLLOWER_CHANCE = 0.25;      // per Merchant attack
// The most A-Worthling power, counted in 25% A-Worthlings (merged ones count for
// more). It was 200, which made a Merchant's damage run away with long fights.
export const MAX_FOLLOWERS = 6;
// Past this many on screen, the smallest A-Worthlings merge in pairs (less lag).
// With the small cap above this is only a safety net: the power cap already keeps
// them to MAX_FOLLOWERS at most.
export const MERGE_AT = MAX_FOLLOWERS;
export const MERGE_TO = MAX_FOLLOWERS / 2;  // ...until this many are left
export const MAX_MERCS = 3;               // hired mercenaries on contract at once

// One order for the entire company, including new hires and mirror images.
export const DEFAULT_COMPANION_COMMAND = 'focus';
export const COMPANION_COMMANDS = [
  { id: 'focus', name: 'Focus Fire', detail: 'Follow your Auto Battle or manual target. Coins splash nearby foes.' },
  { id: 'defend', name: 'Defend', detail: 'Only enemies attacking you, even for splash.' },
  { id: 'aggressive', name: 'Aggressive', detail: 'Pick nearby foes, including villagers in raids.' },
  { id: 'hold', name: 'Hold Fire', detail: 'Follow without attacking. Pause auto-hiring.' },
];
const commands = new Map(COMPANION_COMMANDS.map(order => [order.id, order]));
export const normaliseCompanionCommand = id => commands.has(id) ? id : DEFAULT_COMPANION_COMMAND;
export const companionOrder = game => commands.get(normaliseCompanionCommand(game.companionCommand));

export function setCompanionCommand(game, id) {
  if (game.jobClass !== 'merchant' || game.pvpScene || !commands.has(id)) return false;
  if (game.companionCommand === id) return true;
  game.companionCommand = id;
  syncCompanionTargets(game);
  game._allyFoes = null;
  game.saveSoon = true;
  game.bus.emit('companionCommand', id);
  return true;
}

export function cycleCompanionCommand(game, direction = 1) {
  const index = COMPANION_COMMANDS.indexOf(companionOrder(game));
  const count = COMPANION_COMMANDS.length;
  return setCompanionCommand(game, COMPANION_COMMANDS[(index + (direction < 0 ? -1 : 1) + count) % count].id);
}
export const SPLIT_CHANCE = 0.25;         // per A-Worthling swing: a smaller A-Worthling splits off
// ...and, fighting or not, each A-Worthling has this chance every tick to split
// off another (the owner's ask: they always have a passive chance to spawn).
// About one every 15s each; the MAX_FOLLOWERS power cap still holds.
export const PASSIVE_SPLIT_CHANCE = 0.04;
export const FOLLOWER_SHARE = 0.25;       // of the Merchant's melee damage
export const MERC_SHARE = 0.5;            // a mercenary hits for half the Merchant's melee damage (at least its hired power)
// The Merchant is the strongest class by design (the owner's call): money talks.
// Every hit the Merchant and its allies land is multiplied by merchantPower(),
// which puts it at about twice the median class's single-target and boss damage
// at levels 50-300 (tools/balance/classes.mjs). It stays coin-hungry:
// every throw and skill still costs coins, and allies are still capped.
// It grows a little with Ranged level (MERCHANT_POWER at level 50, up to
// MERCHANT_POWER_MAX): a flat x2 came out at 220% of the median at level 50
// but only 180% at level 300, where the other classes' gear and perks catch up.
// Capped, so it can't run away at very high levels. Raised a touch (from 1.9 +
// 0.0014 a level, capped at 2.4) once harmless kills stopped turning auto
// battlers to the Dark path, whose crits had flattered the Merchant's boss damage.
// Raised by about 30% (from 2.0 + 0.0017 a level, capped at 2.6) when the
// Brawler's Open Wounds made it a stronger boss killer: the owner wants the
// Merchant on top, without weakening the Brawler.
export const MERCHANT_POWER = 2.6, MERCHANT_POWER_PER_LEVEL = 0.0022, MERCHANT_POWER_MAX = 3.4;
export const merchantPower = (game) => (game.jobClass !== 'merchant' ? 1
  : Math.min(MERCHANT_POWER_MAX, MERCHANT_POWER + MERCHANT_POWER_PER_LEVEL * Math.max(0, game.skills.ranged - 50)));
// The coins the Merchant and its allies throw scatter into up to ALLY_SCATTER_FOES
// foes beside the target, each taking ALLY_SCATTER of the hit (melee cleaves take
// 25-70% into 3): the Merchant's crowd damage was among the lowest of any class,
// and now tops the Gladiator's, Sniper's and Wizard's.
export const ALLY_SCATTER = 0.9, ALLY_SCATTER_FOES = 4;
const SEEK = 10;                          // how far an ally looks for a monster (at least)
const STAY_NEAR = 3;                      // they stand within this of the Merchant (no walking)
const LEASH = 14;                         // allies don't chase further than this from the Merchant (at least)
/** How far allies reach: the Merchant's own attack range (its cane's and its
 *  Ranged perks'), never less than SEEK (the owner's ask: the same range as
 *  the Merchant). They throw coins at anything that close to them. */
const allyReach = (game) => Math.max(SEEK, game.attackRange?.() || SEEK);
const CATCH_UP = 24;                      // further than this from the Merchant (a teleport, the MRT): jump back to them
// Every mercenary wears the same look (the owner's call: one common sprite), so
// a hired blade is told apart from townsfolk at a glance. Only the names vary.
const MERC_KIND = 'mercenary_duellist';
const MERC_NAMES = ['Ah Seng the Sellsword', 'Siti Steelhand', 'Big Raju', 'Old Tan', 'Mei the Blade', 'Kumar Ironjaw', 'Lim the Lancer', 'Farah Quickstep'];

/** What one mercenary costs to hire: more as the Merchant grows. */
export const hireCost = (game) => 80 + 15 * game.skills.squashedCombatLevel();   // tuned on the squashed level

/** How an ally's blow scales with the Merchant's weapon (squared in
 *  merchantMax): 1 with a cane, less with anything that hits harder. Equip
 *  best weighs it too (gearscore.js measureDps). */
export const allyWeaponScale = (game) => WEAPON_DMG_MULT.cane / weaponDmgMult(game.equipment);
// A Merchant's allies deal about two thirds of its damage (combat.js, the cane's
// note): twice its own, with a cane in hand.
export const MERCHANT_ALLY_WEIGHT = 2;

/** A mercenary's best hit: grows with the Merchant's level and gear Strength.
 *  Only a floor for a fresh Merchant: past the first levels a mercenary hits for
 *  MERC_SHARE of the Merchant's own hit. (At three times this it outgrew that share
 *  around level 50, where Merchants did half again the median class's damage.) */
export const mercPower = (game) => Math.max(2, Math.round(2 + game.skills.squashedCombatLevel() * 0.12 + (game.equipment.bonuses().ranged || 0) * 0.045));

export const activeMercs = (game) => (game.alliedNpcs?.() ?? game.npcs).filter((n) => n.ally && n.alive && !n.follower);
export const activeFollowers = (game) => (game.alliedNpcs?.() ?? game.npcs).filter((n) => n.ally && n.alive && n.follower);

/** Hire one mercenary next to the player. Returns the mercenary, or null. */
export function hire(game) {
  const p = game.player;
  if (game.jobClass !== 'merchant') { game.msg('Only a Merchant can hire mercenaries.', 'system'); return null; }
  if (!p.alive) return null;
  if (activeMercs(game).length >= MAX_MERCS) { game.msg(`You can only keep ${MAX_MERCS} mercenaries on contract at once.`, 'system'); return null; }
  const cost = hireCost(game);
  if (game.inventory.count('coins') < cost) { game.msg(`A mercenary costs ${cost} coins.`, 'system'); return null; }
  const spot = game._nearestFree(p.x + 1, p.y);
  if (!spot) return null;
  game.inventory.remove('coins', cost);
  const m = game.spawnNpc(MERC_KIND, spot.x, spot.y, { temporary: true, wander: 0 });
  m.ally = true;
  // Name and attackability come from the definition (a mercenary's look, a fighter's name).
  m.def = { ...m.def, name: MERC_NAMES[Math.floor(Math.random() * MERC_NAMES.length)], role: null, attackable: false, dialogue: null };
  m.allyUntil = game.tickCount + MERC_TICKS;
  joinCompany(game, m);
  m.mercPower = mercPower(game);
  game.spawnSparkle(m, '#3fbf9f', 12);
  game.msg(`You hire ${m.name} for ${cost} coins (90 seconds).`, 'level');
  game.bus.emit('mercs');
  return m;
}

/** A Merchant attack may call up an A-Worthling (a smaller copy of the Merchant). */
export function onMerchantAttack(game) {
  if (game.jobClass !== 'merchant' || Math.random() >= FOLLOWER_CHANCE) return null;
  return spawnFollower(game);
}

/** Summon one A-Worthling next to the player. Returns it, or null. */
export function spawnFollower(game, parent = null) {
  const p = game.player;
  if (!p.alive) return null;
  // Total A-Worthling power (each 25% one counts 1, a merged one its share / 25%),
  // counted once a tick then kept up to date here, not by scanning every spawn.
  if (game._followerTick !== game.tickCount) {
    game._followerTick = game.tickCount;
    game._followerCount = activeFollowers(game).reduce((n, f) => n + (f.share || FOLLOWER_SHARE) / FOLLOWER_SHARE, 0);
  }
  if (game._followerCount >= MAX_FOLLOWERS) return null;
  const from = parent || p;
  const spot = game._nearestFree(from.x - 1, from.y);
  if (!spot) return null;
  const f = game.spawnNpc('aworthling', spot.x, spot.y, { temporary: true, wander: 0 });
  f.ally = true;
  f.follower = true;
  game._followersMade = true;   // (see mergeFollowers)
  game._followerCount++;
  // A split-off A-Worthling is drawn smaller but hits just as hard (25%).
  f.share = FOLLOWER_SHARE;
  if (parent) f.def = { ...f.def, name: 'Little A-Worthling', scale: Math.max(0.45, (parent.def.scale || 1) * 0.8) };
  f.allyUntil = Infinity;            // A-Worthlings stay for good
  joinCompany(game, f);
  if (!parent) game.spawnSparkle(f, '#f5b82e', 10);
  // Chat and the Combat tab are updated at most once a tick (see flushAllies),
  // so a swarm of new A-Worthlings doesn't flood the page.
  game._allyNews = game._allyNews || { spawned: 0, xp: {} };
  game._allyNews.spawned++;
  game._allyNews.dirty = true;
  return f;
}

/** New hires and split A-Worthlings join the current fight at the Merchant's pace. */
function joinCompany(game, m) {
  m.stepMul = 0.7;
  m.runMul = 0.4;
  m.allyTarget = game.companionCommand === 'focus' ? focusTarget(game) : null;
}

function regroup(m, spot) {
  m.stopNow();
  m.x = m.tx = spot.x;
  m.y = m.ty = spot.y;
  m._goal = null;
}

// A switch across the Merchant can strand a companion just outside coin
// range. Close the gap towards the player, never chase ahead of them.
function getIntoThrowRange(game, m, target) {
  const reach = allyReach(game);
  const inRange = (x, y) => chebyshev(x, y, target.x, target.y) <= reach;
  if (inRange(m.x, m.y)) return true;
  const p = game.player;
  if (game.companionCommand !== 'focus' || !inRange(p.x, p.y)) return false;
  let x = m.x, y = m.y;
  for (let step = 0; step < STAY_NEAR; step++) {
    x += Math.sign(p.x - x);
    y += Math.sign(p.y - y);
    if (inRange(x, y) && !game.world.isBlocked(x, y)) {
      regroup(m, { x, y });
      return true;
    }
  }
  return false;
}

/** Is this monster fair game for an ally? Bosses, champions and monsters far
 *  above the Merchant's level (the ones area hits leave alone, see
 *  Game._aoeSpares) only once the fight with them has started: allies used to
 *  pelt a level 59 packmate beside a new Merchant's target, and it killed them. */
function fairGame(game, n, defending) {
  if (!n.alive || !n.attackable || n.ally || n.temporaryAlly) return false;
  if (defending) return n.target === game.player;
  const a = game.player.action;
  if (n.target === game.player || (a && a.type === 'attack' && a.npc === n)) return true;
  return !game._aoeSpares(n);
}

/** Monsters near the Merchant that allies may fight, found once a tick and
 *  shared by every ally (scanning the whole world per ally was the big cost). */
function nearbyFoes(game, defending = false) {
  if (game._allyFoesTick === game.tickCount && game._allyFoes && game._allyFoesWorld === game.world &&
      game._allyDefending === defending) return game._allyFoes;
  const p = game.player, out = [];
  // Wide enough for an ally standing beside the Merchant to reach a foe at its full range.
  const leash = Math.max(LEASH, allyReach(game) + STAY_NEAR);
  for (const n of game.nearbyNpcs?.() ?? game.npcs) {
    if (Math.abs(n.x - p.x) > leash || Math.abs(n.y - p.y) > leash || !fairGame(game, n, defending)) continue;
    out.push(n);
  }
  game._allyFoesTick = game.tickCount;
  game._allyFoesWorld = game.world;
  game._allyDefending = defending;
  game._allyFoes = out;
  return out;
}

// A manually aimed skill may briefly use a different foe. Honour the basic
// lock, including a retarget queued mid-cast. A highlighted map entry alone
// is never an attack order. A thrown torch clears the action before impact.
function focusTarget(game) {
  if (!game.player.alive) return null;
  const action = game.player.action;
  const valid = n => n?.alive && n.hp > 0 && n.attackable && !n.ally && !n.temporaryAlly && game.hasNpc(n);
  if (action?.type === 'attack') {
    if (valid(action.resumeLock)) return action.resumeLock;
    return valid(action.npc) ? action.npc : null;
  }
  if (!game.townRaid?.pillage) return null;
  const obj = action?.type === 'siege' ? action.obj : !action && game.townRaid.strike?.obj;
  const target = obj?.siege?.target;
  return obj?.siege?.active && valid(target) ? target : null;
}

// Auto Battle can switch after the allies have already taken their turns.
// Update the whole group's lock together without granting an extra swing.
export function syncCompanionTargets(game) {
  const target = game.companionCommand === 'focus' ? focusTarget(game) : null;
  for (const ally of game.alliedNpcs()) if (ally.alive) ally.allyTarget = target;
}

function pickTarget(game, m) {
  const command = normaliseCompanionCommand(game.companionCommand);
  if (command === 'hold') return null;
  // Keep the shared lock while approaching. mercTick checks each throw's
  // range independently and re-reads the live action before attacking.
  if (command === 'focus') return focusTarget(game);
  let best = null, bd = Infinity;
  const seek = allyReach(game);
  const defending = command === 'defend';
  for (const n of nearbyFoes(game, defending)) {
    if (defending && n.target !== game.player) continue;
    if (!n.alive || n.hp <= 0 || Math.abs(n.x - m.x) > seek || Math.abs(n.y - m.y) > seek) continue;
    const d = chebyshev(n.x, n.y, m.x, m.y);
    if (d < bd || (d === bd && n === m.allyTarget)) { bd = d; best = n; }
  }
  return best;
}

/** Ally cleave: a share of the hit (ALLY_SCATTER) sweeps into up to ALLY_SCATTER_FOES foes beside the target. */
export function allyCleave(game, target, dmg, byPlayer = false) {
  // The cane shares this routine, but orders only restrict companions.
  const order = byPlayer ? 'aggressive' : game.companionCommand;
  // Focus Fire locks the primary throw in pickTarget. Its coins still scatter.
  if (order === 'hold') return;
  const defending = order === 'defend';
  const share = ALLY_SCATTER;
  let hit = 0;
  for (const o of nearbyFoes(game, defending)) {
    if (hit >= ALLY_SCATTER_FOES) break;
    if (defending && o.target !== game.player) continue;
    if (o === target || o.hp <= 0 || !takesSecondaryHit(o) || !o.alive) continue;
    if ((o.def.fixed || o.def.boss) && o.target !== game.player) continue;   // bosses aren't dragged in
    if (chebyshev(o.x, o.y, target.x, target.y) > 1) continue;
    const d = Math.min(o.hp, Math.max(1, Math.round(dmg * share)));
    if (byPlayer) game._damageFoeFromAttack(o, d); else o.takeDamage(d);
    allySplat(game, o, d, '#ffb347');
    allyXp(game, o, d);
    if (!o.target) o.target = game.player;
    if (o.hp <= 0) game.killNpc(o, { byAlly: true });
    hit++;
  }
}

/** One game tick of a mercenary or A-Worthling (called from NPC.tick for allies). */
export function mercTick(game, m) {
  const p = game.player;
  // A class switch may have happened while this map was parked overseas.
  if (game.jobClass !== 'merchant') { m.alive = false; return; }
  // A mercenary's contract ends on time, or if the Merchant falls. A-Worthlings
  // never leave: they just wait while the Merchant is down.
  if (game.tickCount >= m.allyUntil || (!p.alive && !m.follower)) {
    m.alive = false;
    game.spawnSparkle(m, m.follower ? '#f5b82e' : '#3fbf9f', 8);
    game.msg(m.follower ? 'Your A-Worthling shimmers and fades away.' : `${m.name}'s contract is up.`, 'system');
    game.bus.emit('mercs');
    return;
  }
  if (!p.alive) return;
  if (m.follower && Math.random() < PASSIVE_SPLIT_CHANCE) spawnFollower(game, m);
  // Left far behind (the Merchant teleported or rode the MRT): jump to them.
  if (chebyshev(m.x, m.y, p.x, p.y) > CATCH_UP) {
    const spot = game._nearestFree(p.x, p.y + 1);
    if (spot) { regroup(m, spot); game.spawnSparkle(m, m.follower ? '#f5b82e' : '#3fbf9f', 8); }
    return;
  }
  // Allies don't walk (path-finding for a crowd of them was the big lag): they
  // stand beside the Merchant and, when left behind, reappear next to them.
  if (chebyshev(m.x, m.y, p.x, p.y) > STAY_NEAR) {
    const spot = game._nearestFree(p.x + randInt(-2, 2), p.y + randInt(-2, 2));
    if (spot) regroup(m, spot);
  }
  const target = pickTarget(game, m);
  m.allyTarget = target;
  if (target) {
    if (getIntoThrowRange(game, m, target)) {
      m.stop?.();
      // Allies swing exactly as fast as the Merchant: an attack interval of N combat
      // beats (0.3s each) means 2/N swings per 0.6s tick, the remainder carried over.
      // The Merchant's interval, so its haste (a skill's buff, a haste brew,
      // Agility, Dexterity, Gale glyphs) speeds its allies up too.
      const rate = (TICK_MS / COMBAT_BEAT_MS) / Math.max(1e-9, game.attackInterval());
      m.swingAcc = Math.min(6, (m.swingAcc || 0) + rate);
      if (m.swingAcc < 1) {
        if (!target.target) target.target = p;
        return;
      }
      game._swingToward(m, target);
      // Apply the slower swing's power once, after the follower's share or
      // the hired ally's minimum strength has been worked out.
      const own = merchantMax(game, target.def);
      const base = m.follower ? Math.max(1, Math.round(own * (m.share || FOLLOWER_SHARE))) : Math.max(m.mercPower, Math.round(own * MERC_SHARE));
      const max = Math.round(base * autoAttackPower(game.rawAttackInterval(), game.baseAttackInterval()));
      while (m.swingAcc >= 1 && target.hp > 0) {
        m.swingAcc--;
        if (m.follower && Math.random() < SPLIT_CHANCE) spawnFollower(game, m);
        // A-Worthlings roll like the Merchant (never missing, between a quarter of
        // their max and the max); mercenaries roll the same but can miss.
        let raw = m.follower ? randInt(Math.ceil(max / 4), max) : Math.random() < 0.85 ? randInt(Math.ceil(max / 4), max) : 0;
        // The Merchant's allies also turn excess crit chance into damage.
        let critX = 0;
        const chance = raw > 0 ? allyCritChance(game) : 0;
        if (raw > 0 && Math.random() < chance) {
          critX = Math.random() < MEGA_CRIT_CHANCE ? MEGA_CRIT_MULT : CRIT_MULT;
          const critDamage = (game.equipment.bonuses().critDmg || 0) + (game.buffMod?.('critDmg') || 0);
          raw = Math.round(raw * critMultiplier(critX, chance, critDamage));
        }
        const dmg = Math.min(target.hp, raw);
        target.takeDamage(dmg);
        allySplat(game, target, dmg, m.follower ? '#f5b82e' : '#3fbf9f', critX);
        allyCoin(game, m, target);
        if (dmg > 0) {
          game.bus.emit('sfx', impactCue(target.def, target.npcId, critX > 0), target);
          allyCleave(game, target, dmg);   // the coins scatter into foes beside the target
          // Every hit by the Merchant's allies earns the Merchant the full combat XP.
          allyXp(game, target, dmg);
        }
      }
      if (!target.target) target.target = p;
      // Kills by allies don't call up more A-Worthlings: only the Merchant's own do.
      if (target.hp <= 0) { game.killNpc(target, { byAlly: true }); m.swingAcc = 0; }
      return;
    }
  }
}

/** A thrown coin flying from an ally to its target (skipped when the screen is busy). */
function allyCoin(game, m, target) {
  if (game.effects.length >= 200) return;
  const from = m.renderCenter(), to = target.renderCenter();
  const life = Math.min(560, 120 + Math.hypot(to.x - from.x, to.y - from.y) / 0.6);
  game.effects.push({ type: 'projectile', kind: 'coin', jobClass: m.follower ? game.jobClass : null,
    x: from.x, y: from.y - 6, ex: to.x, ey: to.y - 8, color: '#f5b82e', life, maxLife: life, arc: 0 });
}


/** The Merchant's own max hit against a foe, in the style they fight in (coin
 *  throws are ranged now; a melee weapon in hand still counts as melee). */
function merchantMax(game, def) {
  // Gear's Physical damage bonus % counts for allies too: without it their share
  // of the Merchant's damage shrank as its gear grew (about 130% of the median
  // class at level 50, 85% at level 300).
  // So do the Merchant's damage perks and class passives (and boss damage on a
  // boss): they grow with level, and allies deal about two thirds of a Merchant's
  // damage, so without them Merchants slipped from ~125% of the median class at
  // level 50 to ~85% at level 300.
  const gb = game.equipment.bonuses(), perk = game.perkMods?.(game.combatMode()) || {};
  // The cane's own scale is set low to leave room for the allies (about two
  // thirds of a Merchant's damage). Allies use that same scale.
  const k = allyWeaponScale(game);
  // The Merchant's active buffs count for its allies as well (the owner's ask):
  // a skill's damage buff (Hire Bodyguards, Pay Them Off) and its blessings.
  const ranged = game.combatMode() === 'ranged', pm = game.prayerMult?.();
  const pct = (1 + (gb.atkPct || 0) / 100) * (1 + (perk.dmg || 0) + (def?.boss ? (perk.boss || 0) + (gb.bossDmg || 0) / 100 : 0)) * k * k
    * merchantPower(game) * CLASS_POWER   // allies share the Merchant's class power (and every class's x1.2)
    * classDamageFactor(game, ranged ? 'ranged' : 'melee', def)
    * (1 + (game.buffMod?.('dmg') || 0)) * (pm ? (ranged ? pm.ranged : pm.str) : 1);
  if (ranged) {
    const w = game.equipment.get('weapon');
    const str = w ? Math.floor((game.equipment.baseBonuses(w).ranged || 0) / 3) : 0;
    return Math.round(playerRangedVsNpc(game.skills, game.equipment, game.player.rangedStyle, def, str).max * pct);
  }
  return Math.round(playerAttackVsNpc(game.skills, game.equipment, game.player.style, def).max * pct);
}

/** The Merchant's own crit chance (level, gear, perks, and its active skill
 *  buffs and blessings), shared by their allies. */
function allyCritChance(game) {
  const ranged = game.combatMode() === 'ranged';
  return critChance(ranged ? game.skills.ranged : game.skills.attack, game.equipment.bonuses().crit) + (game.perkMods?.(ranged ? 'ranged' : 'melee').crit || 0)
    + (game.buffMod?.('crit') || 0) + (game.prayerCrit?.() || 0);
}

/** Hitsplats from allies: skipped once the screen is already full of effects. */
function allySplat(game, n, d, tint, critX = 0) {
  if (game.effects.length < 250 || critX) game.addHitsplat(n, d, critX && d > 0 ? { critX } : { tint });
  else if (d > 0) n.hurt = 200;
}

/** Ally XP is pooled and handed over once a tick: every XP gain redraws the
 *  Skills panel, so hundreds of small gains a tick froze the page. */
function allyXp(game, foe, dmg) {
  game._allyNews = game._allyNews || { spawned: 0, xp: {} };
  const pool = game._allyNews.xp;
  // Allies throw coins, so every hit they land trains Ranged (with Defence and Hitpoints).
  const mult = game.combatXpMult(foe);
  for (const x of combatXpRanged(game.player.style, dmg)) pool[x.skill] = (pool[x.skill] || 0) + x.xp * mult;
}

/** Once a tick (from the game tick): give the pooled XP and post one line
 *  about new A-Worthlings. */
/** Merging: past MERGE_AT A-Worthlings, the two smallest join into one that hits
 *  as hard as both together (and looks a little bigger), until MERGE_TO are
 *  left. The same total damage, far fewer of them to move, path and draw. */
export function mergeFollowers(game, at = MERGE_AT, to = MERGE_TO) {
  // Only spawnFollower makes A-Worthlings: until it has, there are none to
  // merge, and every other class is spared a pass over the whole world's NPCs each tick.
  if (!game._followersMade) return 0;
  const fs = activeFollowers(game);
  if (fs.length <= at) return 0;
  let merged = 0;
  while (fs.length > to) {
    // Always the two smallest (a merged one can merge again, growing bigger still).
    fs.sort((x, y) => (x.share || FOLLOWER_SHARE) - (y.share || FOLLOWER_SHARE));
    const a = fs.shift(), b = fs[0];
    b.share = (b.share || FOLLOWER_SHARE) + (a.share || FOLLOWER_SHARE);
    a.alive = false;   // removed with the other finished temporary NPCs
    // A little bigger with each merge, but always a touch smaller than the Merchant.
    const size = Math.min(0.95, 0.8 + 0.05 * Math.log2(b.share / FOLLOWER_SHARE));
    b.def = { ...b.def, name: b.share >= FOLLOWER_SHARE * 4 ? 'Big A-Worthling' : 'A-Worthling', scale: size };
    merged++;
  }
  if (merged) game.hasTemps = true;
  return merged;
}

export function flushAllies(game) {
  mergeFollowers(game);
  const news = game._allyNews;
  if (!news) return;
  for (const [skill, xp] of Object.entries(news.xp)) if (xp > 0) game.skills.addXp(skill, xp);
  news.xp = {};
  if (news.spawned) {
    game.msg(news.spawned === 1 ? 'An A-Worthling steps out to fight beside you!' : `${news.spawned} A-Worthlings step out to fight beside you!`, 'system');
    news.spawned = 0;
  }
  if (news.dirty) { news.dirty = false; game.bus.emit('mercs'); }
}
