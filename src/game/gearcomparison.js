import { ARMOUR_FAMILIES, CLASS_BY_ID, WEAPON_TYPE_NAMES, canWear, canWield, noShieldMsg, shieldBarred, sigBarred } from '../data/classes.js';
import { ITEMS, getItem } from '../data/items.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { planCarry } from './carry.js';
import { canDualPair, isTackleBox, isTwoHanded, offhandBlocked, corsairParang, CORSAIR_PARANG_OFFHAND } from './equipment.js';
import { STAT_LABELS, baseAttackSeconds, compareGear, gearLevelRequirements, gearSkillLevel, weaponStyle } from './gear.js';
import { baseGearGame, dpsWith, stowsOffhand } from './gearscore.js';
import { validQuality } from './loot.js';
import { glyphLabel } from './enchanting.js';

export function canCompareGear(id) {
  const item = ITEMS[id];
  return !!item?.equip && !item.tool;
}

export function gearRequirements(game, item, slot, main) {
  const { equip: eq, id } = item;
  const cls = CLASS_BY_ID[game.jobClass];
  const checks = [];
  for (const [skill, needed] of gearLevelRequirements(eq)) {
    const level = gearSkillLevel(game.skills, skill);
    const name = skill === 'combat' ? 'Combat' : SKILL_BY_ID[skill]?.name || skill;
    checks.push({ label: `${name} level ${needed}`, detail: `You have ${level}`, met: level >= needed });
  }
  if (item.signature) {
    const name = CLASS_BY_ID[item.signature.classId].name;
    checks.push({ label: `${name} exclusive`, met: !sigBarred(cls?.id, id) });
  }
  if (eq.classId) checks.push({ label: `${CLASS_BY_ID[eq.classId].name} exclusive`, met: cls?.id === eq.classId });
  if (eq.weaponType && cls && (!item.signature || !canWield(cls.id, eq.weaponType))) {
    checks.push({ label: `Can wield ${WEAPON_TYPE_NAMES[eq.weaponType] || eq.weaponType}`, met: canWield(cls.id, eq.weaponType) });
  }
  if (eq.family) checks.push({ label: `${ARMOUR_FAMILIES[eq.family].name} armour`, met: canWear(cls?.id, id) });
  if (shieldBarred(cls?.id, id, slot)) checks.push({ label: noShieldMsg(cls.id), met: false });
  else if (slot === 'shield' && offhandBlocked(main, id, game.jobClass)) {
    const label = corsairParang(main, game.jobClass) ? CORSAIR_PARANG_OFFHAND
      : isTackleBox(id) ? 'Combat rod or crossbow' : `${getItem(main).name} needs both hands`;
    checks.push({ label, met: false });
  }
  return checks;
}

const roundStat = (n) => Math.round(n * 100) / 100;

function compareStats(id, worn, next, current, slot) {
  const stats = [];
  function add(key, label, before, after, unit = '', lowerIsBetter = false) {
    const from = before == null ? null : roundStat(before);
    const to = roundStat(after);
    const delta = from == null ? null : roundStat(to - from);
    stats.push({ key, label, from, to, delta, unit, lowerIsBetter });
  }
  for (const [key, label] of Object.entries(STAT_LABELS)) {
    const from = current[key] || 0, to = next[key] || 0;
    if (from || to) add(key, label.replace(/ %$/, ''), from, to, label.endsWith('%') ? '%' : '');
  }
  if (slot === 'weapon') {
    const swing = (id) => getItem(id).equip?.slot === 'weapon' ? baseAttackSeconds(id) : null;
    add('swing', 'Base attack time', worn ? swing(worn) : null, swing(id), ' s', true);
  }
  return stats;
}

/** Compare base stats in fresh copies of the loadout. Keep actions and notes
 *  about what happens on equip tied to the real copy. */
export function gearComparison(game, id, quality = null, wantedSlot = null) {
  if (!canCompareGear(id)) return null;
  const item = getItem(id);
  const baseSlot = item.equip.slot;
  const eq = game.equipment;
  const main = eq.get('weapon');
  const canSelect = baseSlot === 'weapon' && canDualPair(id, main, game.jobClass) && !offhandBlocked(main, id, game.jobClass);
  const slots = canSelect ? ['weapon', 'shield'] : [baseSlot];
  const slot = slots.includes(wantedSlot) ? wantedSlot : canSelect && game.goesOffhand(id) ? 'shield' : baseSlot;
  const q = validQuality(quality);
  const checks = gearRequirements(game, item, slot, main);
  const ready = checks.every((req) => req.met);
  const worn = eq.get(slot);
  const wornQuality = eq.qualityIn(slot);
  const current = worn ? eq.baseBonuses(worn) : {};
  const carry = ready ? planCarry(eq, id, slot, q) : null;

  const base = baseGearGame(game), preview = base.equipment;
  const { verdict } = compareGear(id, preview, slot, null, game.combatMode?.());
  const off = eq.get('shield');
  const stowed = slot === 'weapon' && stowsOffhand(id, off, game.jobClass) ? off : null;
  // Damage follows the combat rules for the two clean loadouts. Only show
  // it for a piece you can wear, of the style you fight with.
  const sameStyle = baseSlot !== 'weapon' || !worn || getItem(worn).equip.slot !== 'weapon' || weaponStyle(worn) === weaponStyle(id);
  let damage = null;
  if (ready && sameStyle && game.combatMode) {
    const from = dpsWith(base, slot, worn);
    const to = dpsWith(base, slot, id);
    damage = { from, to, change: from > 0 ? to / from - 1 : null };
  }
  const beforeSets = eq.activeSets();
  preview.set(slot, id);
  if (stowed) preview.clearSlot('shield');
  const afterSets = preview.activeSets();
  // Keep the exact tier and empowerment behind the display names. The
  // incoming piece may have different bindings once the upgrade carries.
  const boundGlyphs = {
    worn: game.enchanting?.on(worn) ?? [],
    next: carry?.glyphs?.next ?? game.enchanting?.on(id) ?? [],
  };

  return {
    id, quality: q, slot, slots, worn, wornQuality, ready, checks, carry, stowed, damage, verdict,
    stats: compareStats(id, worn, eq.baseBonuses(id), current, slot),
    gainedSets: afterSets.filter((set) => !beforeSets.includes(set)),
    lostSets: beforeSets.filter((set) => !afterSets.includes(set)),
    twoHanded: isTwoHanded(id),
    style: item.equip.style || null,
    styleFits: preview.styleFits(id),
    boundGlyphs,
    glyphs: { worn: boundGlyphs.worn.map(glyphLabel), next: boundGlyphs.next.map(glyphLabel) },
  };
}
