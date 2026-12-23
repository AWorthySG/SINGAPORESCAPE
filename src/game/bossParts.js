// A part is a secondary objective on an existing foe. The attack still does
// its usual damage. Only new HP lost to a directed hit counts towards a break.
import { TICK_MS } from '../config.js';
import { bossAnatomy } from '../data/bossAnatomy.js';
import { bossPartBonuses } from '../data/bossPartBonuses.js';
import { BOSS_MECHANICS } from '../data/bossMechanics.js';
import { bossPhase } from './bossPhases.js';
import { supplyAtLevel } from '../data/dropEquipment.js';
import { lootTier, rewardLevel } from '../data/combatDrops.js';
import { mechAbilityUsed, MECH_RANGE } from './bossmech.js';
import { staggerFoe } from './combat.js';
import { ARMOUR, WEAPON, SOURCE, PART_COSTS, FOLLOW_MS, FOLLOW_BOOST, OPEN_BOOST, COUNTER_BOOST,
  PIERCE, BLOW_REDUCTION, breakPair } from './bossPartRules.js';

const plans = new WeakMap();
// Keep the damage on the falling sprite without keeping any combat perks
// or a second opportunity to claim the drops.
const fallen = new WeakMap();

export function partVisual(npc) {
  const plan = npc.alive ? current(npc) : fallen.get(npc);
  return plan && (plan.active != null || plan.count) ? plan : null;
}

// Respawning may recycle a boss at the same level, even if it died before
// the player landed a hit. Never carry an old selection into its next life.
export function resetParts(npc) {
  plans.delete(npc);
  fallen.delete(npc);
}

function current(npc) {
  const plan = plans.get(npc);
  if (!plan) return;
  // Rematch scaling can change the health pool. Respawn explicitly clears
  // the plan, including when the player never hit the selected part.
  if (plan.maxHp !== npc.maxHp) {
    plans.delete(npc);
    return;
  }
  return plan;
}

export function partPlan(game, npc) {
  if (!npc?.alive || !npc.attackable || !game.player?.alive || !(npc.def?.boss || npc.champion)
    || npc.temporary || npc.wave || npc.arenaGhost || npc.ally || npc.townGuard || game.arenaDuel || game.pvpScene) return null;
  const existing = current(npc);
  if (existing) return existing;
  const def = npc.def, body = bossAnatomy(npc.npcId, def);
  const bonuses = bossPartBonuses(npc.npcId, def);
  const boss = !!def.boss;
  const tier = lootTier(rewardLevel(def), boss);
  const signature = boss && (def.ability || def.mechanic);
  const block = def.summit ? 'Block next signature attack'
    : signature ? 'Block next ' + (def.ability?.name || def.mechanic || 'special')
    : boss ? 'Block next blow' : 'Block next heavy blow';
  const effects = ['+' + PIERCE + '% armour pierce', '−' + BLOW_REDUCTION + '% damage from blows', block];
  const parts = PART_COSTS.map((fraction, i) => {
    const material = body[2 * i + 1];
    const item = supplyAtLevel(material, tier) || 'bones';
    const bonus = bonuses?.[i];
    return { name: body[2 * i], item, effect: effects[i], bonus, charges: bonus?.charges,
      fraction, need: Math.ceil(npc.maxHp * fraction), damage: 0, broken: false };
  });
  const plan = { parts, player: game.player, boss, signature: !!signature, maxHp: npc.maxHp, limit: boss ? 2 : 1, count: 0, active: null, spent: false,
    first: null, combo: null, followUntil: 0, recoveryUntil: 0, dodgeUntil: 0, lastCue: -Infinity };
  plans.set(npc, plan);
  return plan;
}

export function choosePart(game, npc, index) {
  const plan = partPlan(game, npc);
  if (!Number.isInteger(index) || !plan?.parts[index] || plan.parts[index].broken || plan.count >= plan.limit) return;
  plan.active = plan.active === index ? null : index;
}

// Track the attacks that actually happened. An idle NPC with a cooling
// weapon, or a red zone from another foe, cannot open this boss's armour.
export function recordRecovery(game, npc, dodged = false) {
  const plan = current(npc);
  if (!plan || plan.parts[ARMOUR].broken || plan.count >= plan.limit) return;
  if (dodged) plan.dodgeUntil = game.tickCount + 3;
  else plan.recoveryUntil = game.tickCount + 2;
}

const now = game => game.playMs ?? (game.tickCount || 0) * TICK_MS;
const remaining = (game, plan) => Math.max(0, plan.followUntil - now(game)) / 1000;
const normal = { boost: 1, reason: '', seconds: null };
const canEnrage = npc => npc.def.ability || npc.def.mechanic !== 'enrage' || (!npc.enraged && npc.hp < npc.maxHp * 0.4);

// One source of truth for the live cue and the hit. A counter is only
// credited when the main hand really spends it. Off-hand hits still use
// the normal opening, even while a counter is armed.
function opening(game, npc, plan, index, counter) {
  if (plan.count >= plan.limit || plan.parts[index].broken) return normal;
  const tick = game.tickCount || 0;
  const exposed = (reason, ticks) => ({ boost: OPEN_BOOST, reason,
    seconds: Math.max(0, ticks * TICK_MS - (game.tickAcc || 0)) / 1000 });
  if (counter) return { boost: COUNTER_BOOST, reason: 'Counter ready', seconds: Math.max(0, counter.until - now(game)) / 1000 };
  if (index === ARMOUR) {
    if (npc.stunTicks > 0) return exposed('Staggered', npc.stunTicks);
    if (npc.mechOpeningUntil > tick) return exposed('Exposed', npc.mechOpeningUntil - tick);
    if (plan.dodgeUntil > tick) return exposed('Dodged', plan.dodgeUntil - tick);
    if (plan.recoveryUntil > tick) return exposed('Recovering', plan.recoveryUntil - tick);
  } else if (npc.target === game.player) {
    const distance = Math.max(Math.abs(npc.x - game.player.x), Math.abs(npc.y - game.player.y));
    const cast = npc.mech?.type === 'cast' && npc.mech.until >= tick;
    const close = distance <= 1 && !(npc.groundMoveUntil > tick + 1);
    const swing = close && !cast && !(npc.stunTicks > 0) && !(plan.boss && npc.aoeCooldown <= 1)
      && npc.attackCooldown <= 2;
    if (index === WEAPON && swing) {
      return exposed(npc.windup ? 'Heavy wind-up' : 'Winding up', Math.max(1, npc.attackCooldown));
    }
    if (index === SOURCE) {
      if (cast && distance <= MECH_RANGE + 2) return exposed('Casting', npc.mech.until - tick);
      if (plan.signature && canEnrage(npc)) {
        if (game._ks?.npc === npc && game._ks.until > tick) return exposed('Charging', game._ks.until - tick);
        if (close && npc.specialCooldown <= 2) return exposed('Special soon', Math.max(1, npc.specialCooldown));
      } else if (!plan.signature && swing && (plan.boss || npc.windup)) {
        return exposed(plan.boss ? 'Blow soon' : 'Heavy wind-up', Math.max(1, npc.attackCooldown));
      }
    }
  }
  const seconds = remaining(game, plan);
  return seconds > 0 ? { boost: FOLLOW_BOOST, reason: 'Follow-up', seconds } : normal;
}

function bonusActive(npc, plan, part) {
  return part.broken && part.bonus && part.charges !== 0 &&
    (!part.bonus.when || part.bonus.when(npc, plan.player));
}

function bonusPreview(npc, plan, part) {
  const bonus = part.bonus;
  if (!bonus) return '';
  if (!part.broken) return 'On break · ' + bonus.text;
  if (bonus.charges) return part.charges
    ? '−' + bonus.reduction + '% damage · ' + part.charges + (part.charges === 1 ? ' blow left' : ' blows left')
    : 'Used · ' + bonus.text;
  return (bonusActive(npc, plan, part) ? 'Active · ' : 'Inactive · ') + bonus.text;
}

export function partOutlook(game, npc, plan) {
  const c = game.armedCounter;
  const counter = c?.foe === npc && c.cls === game.jobClass && c.until > now(game) ? c : null;
  const parts = plan.parts.map((part, index) => {
    const pair = plan.count === 1 && plan.limit === 2 ? breakPair(plan.first, index) : null;
    const hint = index === ARMOUR ? 'Hit after a swing, stagger or ground dodge.'
      : index === WEAPON ? 'Break during wind-up to stop the blow.'
      : (bossPhase(npc)?.mechanic || BOSS_MECHANICS[npc.npcId])?.type === 'cast' ? 'Break during a cast to interrupt it instead of saving the block.'
      : plan.signature ? 'Aim as the special charges. Keep dodging ground attacks.'
      : plan.boss ? 'Aim just before a blow.' : 'Aim during a heavy wind-up.';
    return { ...opening(game, npc, plan, index, counter), hint, bonus: bonusPreview(npc, plan, part),
      pair: pair ? pair.name + ' · ' + pair.effect : '' };
  });
  return { parts, followSeconds: remaining(game, plan), combo: plan.combo?.name || '', comboEffect: plan.combo?.effect || '' };
}

// Snapshot before a skill applies its stun or displaces the target. A
// successful hit should not close the very wind-up the player aimed for.
export function aimedStrike(game, npc, counter) {
  const plan = current(npc);
  if (plan?.active == null || (game.player.target && game.player.target !== npc)) return null;
  const { boost } = opening(game, npc, plan, plan.active, null);
  return { index: plan.active, boost: counter ? COUNTER_BOOST : boost, exposed: boost === OPEN_BOOST };
}

// Evaluate each component at impact, including when the boss heals or
// changes position. Damage previews must never consume a shield charge.
function extra(npc, plan, stat) {
  if (!plan?.count) return 0;
  let amount = 0;
  for (const part of plan.parts) {
    if (part.bonus?.[stat] && bonusActive(npc, plan, part)) amount += part.bonus[stat];
  }
  return amount;
}

export function directBonus(npc) {
  const plan = current(npc);
  return (plan?.combo?.damage || 0) + extra(npc, plan, 'damage');
}

function breakEffect(game, npc, plan, aim) {
  if (aim.index === WEAPON && aim.exposed) {
    npc.windup = npc.telegraph = 0;
    staggerFoe(npc, 3);
    return 'Swing stopped!';
  }
  if (aim.index === SOURCE && npc.mech?.type === 'cast' && npc.target === game.player) {
    // Use the cast's own interrupt path. Range, cooldown, stance rewards
    // and the active-mechanic registry must all agree on the result.
    mechAbilityUsed(game, npc);
    if (!npc.mech) {
      plan.spent = true;
      return 'Cast interrupted!';
    }
  }
  return '';
}

export function strikePart(game, npc, dmg, aim = aimedStrike(game, npc, false), contact = null) {
  if (!aim || !npc.alive || !game.player.alive || !(dmg > 0)) return;
  const plan = current(npc);
  if (!plan || plan.active !== aim.index || game.arenaDuel || game.pvpScene) return;
  const loss = Math.min(npc.hp, npc.eliteLowestHp ?? npc.hp) - Math.max(0, npc.hp - dmg);
  if (!(loss > 0)) return;
  const part = plan.parts[aim.index];
  // Multiply only fresh HP lost. Keep half-points between follow-up hits.
  part.damage = Math.min(part.need, part.damage + loss * aim.boost);
  part.hitAt = now(game);
  if (part.damage < part.need) {
    if (aim.boost > 1 && now(game) - plan.lastCue >= 1200) {
      plan.lastCue = now(game);
      game.addHitsplat(npc, 0, { text: part.name + ' ×' + aim.boost, tint: '#ffdc79', noMerge: true });
    }
    return;
  }
  part.broken = true;
  // The rules take effect immediately. Share just the presentation delay
  // with this hand or projectile, never retain the shot or its target.
  if (contact) contact.breakCue = part.breakCue = {};
  plan.count++;
  plan.active = null;
  const alive = dmg < npc.hp;
  const reaction = alive ? breakEffect(game, npc, plan, aim) : '';
  if (plan.count === 1) {
    plan.first = aim.index;
    if (plan.limit > 1 && alive) plan.followUntil = now(game) + FOLLOW_MS;
  } else {
    plan.followUntil = 0;
    const pair = plan.combo = breakPair(plan.first, aim.index);
    if (pair.pierce) plan.parts[ARMOUR].effect = '+' + pair.pierce + '% armour pierce';
    if (pair.reduction) plan.parts[WEAPON].effect = '−' + pair.reduction + '% damage from blows';
    if (pair.stagger && alive) staggerFoe(npc, pair.stagger);
  }
  game.addHitsplat(npc, 0, { text: reaction || part.name + ' broken!', tint: '#ffdc79', noMerge: true });
  if (plan.combo && alive) game.addHitsplat(game.player, 0, { text: plan.combo.name, tint: '#76f0cd', noMerge: true });
  // The actual debris comes from the damaged joint. Reserve a small
  // separate sparkle for completing the two-part combo.
  if (plan.combo) game.spawnSparkle(game.player, '#76f0cd', 6);
  game.msg(part.name + ' broken! ' + (plan.spent && aim.index === SOURCE ? reaction : part.effect + '.') +
    (part.bonus && alive ? ' ' + part.bonus.text + '.' : '') +
    (plan.combo ? ' ' + plan.combo.name + ' · ' + plan.combo.effect + '.' : ''), 'combat');
  game.bus?.emit('sfx', 'ability:interrupt');
  game.bus?.emit('boss-parts');
}

export function brokenPierce(npc) {
  const plan = current(npc);
  return (plan?.parts[ARMOUR].broken ? plan.combo?.pierce ?? PIERCE : 0) + extra(npc, plan, 'pierce');
}

function blowReduction(npc, plan) {
  const base = plan.parts[WEAPON].broken ? plan.combo?.reduction ?? BLOW_REDUCTION : 0;
  return base + extra(npc, plan, 'reduction');
}

export function partTotals(npc) {
  const plan = current(npc);
  if (!plan?.count || !plan.boss) return null;
  return { pierce: brokenPierce(npc), damage: directBonus(npc), reduction: blowReduction(npc, plan) };
}

export function softenBlow(npc, dmg, heavy) {
  const plan = current(npc);
  if (!plan || dmg <= 0) return dmg;
  if (!plan.signature && (plan.boss || heavy) && plan.parts[SOURCE].broken && !plan.spent) {
    plan.spent = true;
    return 0;
  }
  const reduction = blowReduction(npc, plan);
  if (!reduction) return dmg;
  // A blocked special, missed swing or fully blocked blow never spends a charge.
  for (const part of plan.parts) if (part.charges && bonusActive(npc, plan, part)) part.charges--;
  return Math.floor(dmg * (100 - reduction) / 100);
}

export function blockSignature(game, npc) {
  const plan = current(npc);
  if (!plan?.signature || !plan.parts[SOURCE].broken || plan.spent) return false;
  if (!canEnrage(npc)) return false;
  plan.spent = true;
  game.addHitsplat(npc, 0, { text: 'Special blocked!' });
  game.msg('Broken ' + plan.parts[SOURCE].name.toLowerCase() + ' stopped the special attack!', 'combat');
  return true;
}

// A fixed single material per break, paid through normal loot exactly once.
// Losing aggro, healing or extra rolls cannot generate extra rewards.
export function finishParts(game, npc, loot) {
  const plan = current(npc);
  if (!plan || npc.hp > 0) return;
  plans.delete(npc);
  if (plan.count) {
    plan.active = null;
    fallen.set(npc, plan);
  }
  for (const part of plan.parts) if (part.broken) loot.push([part.item, 1, 'rare']);
}
