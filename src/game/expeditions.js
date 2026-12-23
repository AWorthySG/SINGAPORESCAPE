import { defenceCleared } from './raidDefence.js';
import { EXPEDITIONS, EXPEDITION_TIERS } from '../data/expeditions.js';
import { SETTLEMENT_RAIDS, raidSettlement } from '../data/townRaids.js';
import { expeditionReward, expeditionQuality } from '../data/expeditionRewards.js';
import { getItem } from '../data/items.js';
import { siegeRoles } from '../data/raidDistricts.js';
import { siegeRemaining } from './siege.js';
import { raidCargo, raidSupplyState } from './raidSupplies.js';
import { raidCampaign, raidCoins } from './raidCampaign.js';
import { dpsNow, hitReductionNow } from './statsheet.js';

const destinations = new Set([...EXPEDITIONS, ...SETTLEMENT_RAIDS]);

// The trophy book stores completed runs. No timers, borrowed health or
// unfinished fights survive a reload. A tier requires every earlier one.
export function readExpeditions(raw) {
  const book = {};
  for (const { id, country } of destinations) {
    const rows = raw?.[id];
    if (!Array.isArray(rows)) continue;
    const records = [];
    for (const row of rows.slice(0, EXPEDITION_TIERS.length)) {
      if (!Number.isSafeInteger(row?.wins) || row.wins < 1 ||
          !Number.isSafeInteger(row.best) || row.best < 1) break;
      const record = { wins: Math.min(row.wins, 999999), best: row.best, clean: row.clean === true };
      if (country && Number.isInteger(row.secured) && row.secured > 0 && row.secured <= 3) record.secured = row.secured;
      if (country && row.pillaged === true) record.pillaged = true;
      records.push(record);
    }
    if (records.length) book[id] = records;
  }
  return book;
}

export function entryIssue(g, place, tier, pillage = false) {
  if (!destinations.has(place) || !Number.isInteger(tier) || !EXPEDITION_TIERS[tier]) return 'Choose a destination and difficulty.';
  if (typeof pillage !== 'boolean' || (place.port && !pillage) || (pillage && !place.country)) return 'Choose a valid raid mode.';
  if (g.townRaid) return 'Finish or leave your current town raid first.';
  if (tier > (g.expeditions?.[place.id]?.length || 0)) return 'Clear ' + EXPEDITION_TIERS[tier - 1].name + ' here first.';
  if (place.country) {
    if (pillage && siegeRemaining(g, place.id)) return place.name + ' is still rebuilding.';
    const town = raidSettlement(g.world, place);
    if (g.world.country !== place.country || !town ||
        !(Math.max(Math.abs(g.player.x - town.x), Math.abs(g.player.y - town.y)) <= (pillage ? 20 : 12))) {
      return 'Travel to ' + place.name + ' to start this raid.';
    }
  } else if (g.world.country) return 'Return to Singapore for this dungeon.';
  return travelIssue(g);
}

export function travelIssue(g) {
  if (!g.jobClass) return 'Choose a class before setting out.';
  if (!g.player?.alive || g.pvpScene || g.arenaDuel || g.story?.scene || g.waves?.active ||
      g.backgroundProgress || g.world.zoneAt(g.player.x, g.player.y)?.instance) return 'Return to the open island first.';
  if (g._inCombat() || g.hasNpcAttacker?.() || g.casting) return 'Finish your fight first.';
  return '';
}

export const TRAITS = {
  melee: 'Guard counters for two strikes.',
  ranged: 'Strikes recover 15% faster.',
  magic: 'Bursts hit 25% harder.',
  dance: 'A last-moment sidestep fills Burst.',
};

// The normal game spans thousands of levels. Compress sustained DPS and
// survivability into a short action encounter where a late player still
// has to read patterns and a new character can win by avoiding damage.
export function expeditionStats(g) {
  const mode = g.combatMode();
  const power = Math.max(1, dpsNow(g).perSec);
  const hit = Math.round(9 + Math.min(13, Math.log2(power + 1) * 0.64));
  const hp = Math.round(86 + Math.min(48, Math.log2(g.maxHp() + 1) * 3) + 24 * hitReductionNow(g, true).total);
  return { mode, hit, hp, speed: mode === 'ranged' ? 510 : 600 };
}

export function startExpedition(g, place, tier, random = Math.random) {
  if (place?.country || entryIssue(g, place, tier)) return null;
  const stats = expeditionStats(g);
  const choices = [0, 1, 2];
  for (let i = 2; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return {
    place, tier, rules: EXPEDITION_TIERS[tier], stats, choices, cls: g.jobClass,
    stage: 'puzzle', hp: stats.hp, elapsed: 0, wounds: 0, guards: 0, dodges: 0,
    risk: false, solved: false, paid: false,
  };
}

export function answerLock(run, index) {
  if (run.stage !== 'puzzle' || !run.choices.includes(index)) return;
  run.solved = index === 0;
  run.stage = 'unsealed';
}

export const GUARD_MS = 2500;
const ALL = 7;
const flag = n => 1 << n;
const except = n => ALL ^ flag(n);
export const dangerAt = (run, lane) => Boolean(run.danger & flag(lane));

function telegraph(run) {
  const { place, lane } = run;
  const fury = run.final && run.foeHp <= run.foeMax / 2;
  if (fury && !run.fury) {
    run.fury = true;
    run.index = 0;
  }
  const pattern = !run.final ? ['mark', place.pattern[0], 'centre', 'edges'] : fury ? place.fury : place.pattern;
  const kind = pattern[run.index++ % pattern.length];
  const lanes = {
    mark: flag(lane), echo: run.previous || flag(lane), guard: ALL,
    centre: flag(1), edges: except(1), right: except(0), left: except(2),
    pin: except(lane), next: except((lane + 1) % 3), roll: flag(run.shell % 3),
  };
  if (kind === 'roll') run.shell++;
  run.danger = lanes[kind];
  run.guarding = false;
  run.evaded = false;
  run.windup = Math.round(run.rules.warning * (!run.final ? 1.1 : run.fury ? 0.83 : 1));
  run.next = run.elapsed + run.windup;
  run.notice = run.danger === ALL ? 'Guard now! All lanes under fire.'
    : dangerAt(run, lane) ? 'Move to a lit safe lane.' : 'Safe here. Strike now!';
}

export function enterChamber(run, risk = false) {
  if (!['unsealed', 'fork'].includes(run.stage)) return;
  run.final = run.stage === 'fork';
  run.risk = run.final && risk;
  if (run.final && !risk) run.hp = Math.min(run.stats.hp, run.hp + Math.ceil(run.stats.hp * .4));
  run.stage = 'fight';
  const health = !run.final ? 195 : risk ? 485 : 390;
  run.foeHp = run.foeMax = Math.round(health * run.rules.hp);
  run.lane = 1;
  run.hitAt = run.hurtAt = -Infinity;
  run.damage = 0;
  run.lastStrike = run.elapsed - run.stats.speed;
  run.guardReady = run.elapsed;
  run.charge = run.solved ? 3 : 0;
  run.index = run.shell = run.previous = 0;
  run.fury = false;
  run.danger = 0;
  run.next = run.elapsed + 950;
  run.notice = run.final ? run.place.move + ' · Watch the lanes.' : 'Tap Strike to attack.';
}

function hurtFoe(run, damage) {
  run.foeHp = Math.max(0, run.foeHp - damage);
  run.damage = damage;
  run.hitAt = run.elapsed;
  if (!run.foeHp) run.stage = run.final ? 'won' : 'fork';
}

export function expeditionAction(run, action) {
  if (run.stage !== 'fight') return;
  if (action === 'guard') {
    if (!run.danger || run.guarding || run.guardReady > run.elapsed) return;
    run.guarding = true;
    run.guardReady = run.elapsed + GUARD_MS;
    run.notice = 'Guard raised until impact.';
  } else if (action === 'strike' || action === 'burst') {
    const burst = action === 'burst';
    if (run.elapsed - run.lastStrike < run.stats.speed || (burst && run.charge < 3)) return;
    run.lastStrike = run.elapsed;
    run.charge = burst ? 0 : Math.min(3, run.charge + 1);
    const power = burst ? run.stats.mode === 'magic' ? 3.75 : 3 : 1;
    hurtFoe(run, Math.round(run.stats.hit * power));
  } else if (Number.isInteger(action) && action >= 0 && action < 3 && run.lane !== action) {
    if (dangerAt(run, run.lane) && !dangerAt(run, action) && run.next - run.elapsed <= 360) run.evaded = true;
    run.lane = action;
    if (run.danger && !run.guarding && run.danger !== ALL) run.notice = dangerAt(run, action) ? 'Danger! Move again.' : 'Safe. Keep attacking!';
  }
}

// Runs on visible game time. No wall-clock deadlines or idle hits.
export function advanceExpedition(run, ms) {
  if (run.stage !== 'fight' || !(ms > 0)) return;
  run.elapsed += Math.min(100, ms);
  if (run.elapsed < run.next) return;
  if (!run.danger) return telegraph(run);
  if (run.guarding && dangerAt(run, run.lane)) {
    run.guards++;
    run.charge = Math.min(3, run.charge + 1);
    run.notice = 'Blocked! +1 charge';
    if (run.stats.mode === 'melee') {
      run.notice = 'Counter! +1 charge';
      hurtFoe(run, run.stats.hit * 2);
    }
  } else if (dangerAt(run, run.lane)) {
    const damage = Math.round(run.rules.hit * (run.final ? 1 : .8));
    run.hp = Math.max(0, run.hp - damage);
    run.wounds++;
    run.hurtAt = run.elapsed;
    run.notice = 'Hit! −' + damage + ' HP';
    if (!run.hp) run.stage = 'lost';
  } else {
    run.dodges++;
    if (run.evaded) run.charge = Math.min(3, run.charge + (run.stats.mode === 'dance' ? 3 : 1));
    run.notice = run.evaded ? (run.charge === 3 ? 'Perfect step! Burst ready.' : 'Perfect step! +1 charge') : 'Clear! Keep attacking.';
  }
  run.previous = run.danger;
  run.danger = 0;
  run.guarding = false;
  run.next = run.elapsed + (run.fury ? 550 : 780);
}

export const expeditionCoins = (rules, risk) => Math.round(rules.coins * (risk ? 1.5 : 1));

export function payExpedition(g, run) {
  if (run.paid || run.cls !== g.jobClass) return null;
  // The last blow is still in combat. Use the actual three cleared
  // districts and active scene, not the out-of-combat travel gate.
  if (run.place.country) {
    const roles = run.pillage ? siegeRoles(run.place) : [];
    if (run !== g.townRaid || !defenceCleared(run) || !SETTLEMENT_RAIDS.includes(run.place) || run.world !== g.world || run.place.country !== g.world.country
        || !run.town || raidSettlement(g.world, run.place) !== run.town || (run.place.port && !run.pillage)
        || (run.pillage && (run.razed !== roles.length || run.buildings?.length !== roles.length ||
          run.buildings.some((obj, i) => obj.portTown !== run.place.id || obj.sight !== roles[i] || obj.siege?.hp !== 0)))
        || !g.player.alive || !(g.player.hp > 0) || run.district !== 2 || run.cleared !== 3
        || !run.foe?.townRaid || run.foe.alive || run.foe.hp !== 0 || run.foe.npcId !== run.place.boss[0]
        || !Number.isInteger(run.tier) || !EXPEDITION_TIERS[run.tier] || run.rules !== EXPEDITION_TIERS[run.tier]
        || run.tier > (g.expeditions?.[run.place.id]?.length || 0)) return null;
  } else if (run.stage !== 'won' || entryIssue(g, run.place, run.tier)) return null;
  run.paid = true;
  const id = run.place.id;
  const rows = (g.expeditions ||= {})[id] ||= [];
  const old = rows[run.tier];
  const time = Math.max(1, Math.round(run.elapsed));
  const best = Math.min(time, old?.best ?? Infinity);
  const secured = run.place.country && Number.isInteger(run.secured) && run.secured >= 1 && run.secured <= 3 ? run.secured : 0;
  const before = run.place.country && raidCampaign(g);
  const coins = before ? raidCoins(g, run.tier, secured, run.pillage) : expeditionCoins(run.rules, run.risk);
  const item = old ? null : expeditionReward(id);
  const quality = expeditionQuality(run.tier);
  rows[run.tier] = { wins: Math.min(999999, (old?.wins || 0) + 1), best, clean: !!old?.clean || !run.wounds };
  if (run.place.country && (run.pillage || old?.pillaged)) rows[run.tier].pillaged = true;
  const top = Math.max(secured, old?.secured || 0);
  if (top) rows[run.tier].secured = top;
  const cargo = raidCargo(run.place, run.tier, secured, run.pillage);
  if (cargo.length) {
    const quest = raidSupplyState(g);
    const stamp = !run.place.port && quest.active && !quest.pending && !quest.claimed.includes(run.place.country);
    if (stamp) g.raidSupplies = { ...quest, pending: id };
    for (const [resource, qty] of cargo) g.inventory.add(resource, qty);
    const receipt = cargo.map(([resource, qty]) => qty + ' × ' + getItem(resource).name).join(', ');
    g.msg((secured === 3 ? 'Double cargo · ' : 'Raid cargo · ') + receipt + (stamp ? '. Return to Singapore to claim your shipment reward.' : '.'), 'level');
    if (stamp) g.bus.emit('quest');
  }
  g.inventory.add('coins', coins);
  if (item) g.inventory.add(item, 1, quality);
  g.saveSoon = true;
  g.msg(run.place.name + ' · ' + run.rules.name + ' cleared! ' + coins + ' coins' + (item ? ' and new expedition gear.' : '.'), 'level');
  if (before) {
    const { rank, marks, maximum } = raidCampaign(g);
    if (marks > before.marks) {
      const promotion = rank !== before.rank ? ' · Promoted to ' + rank.name + '! +' + rank.bonus + '% coins on future raids.' : '';
      g.msg('Raid campaign · ' + marks + '/' + maximum + ' marks' + promotion, 'level');
    }
  }
  return { best, record: !old || time < old.best, coins, item, quality, ...(cargo.length ? { cargo } : {}) };
}
