import { WEAPON_TYPE_NAMES, weaponTypeOf } from '../data/classes.js';

// The setting is a permanent unlock for a family. Its inset can be changed
// freely. Neither a gear swap nor selling the item transfers the unlock.
export const SETTINGS = [
  { name: 'Inlay', kills: 50, bosses: 0, cost: [['iron_bar', 2], ['upgrade_stone', 4]] },
  { name: 'Filigree', kills: 500, bosses: 0, cost: [['steel_bar', 6], ['sapphire', 3], ['upgrade_stone', 12]] },
  { name: 'Crown', kills: 2000, bosses: 3, cost: [['mithril_bar', 10], ['diamond', 2], ['upgrade_stone', 30]] },
];
export const INSETS = {
  sunbird: { name: 'Sunbird', gem: 'ruby', colour: '#ff6947', light: '#ffe596', stat: 'bossDmg', step: 5 },
  kingfisher: { name: 'Kingfisher', gem: 'sapphire', colour: '#248ae7', light: '#8ff8ff', stat: 'mobDmg', step: 5 },
  pangolin: { name: 'Pangolin', gem: 'emerald', colour: '#24bd87', light: '#e5ff92', stat: 'lifesteal', step: 1 },
};
export const GROWTH_LABEL = {
  bossDmg: 'damage vs bosses and champions', mobDmg: 'damage vs regular monsters', lifesteal: 'lifesteal',
  crit: 'crit chance', critDmg: 'crit damage', pierce: 'armour pierce', atkPct: 'physical damage', magPct: 'magic damage',
};

const familyBonus = {};
for (const [stat, step, types] of [
  ['crit', 2, 'pistol dagger kerambit scimitar shortbow shuriken claws knuckles monk_gloves fan chakram barber_shears pearl_shaker karaoke_remote flash_camera'],
  ['critDmg', 5, 'rifle crossbow longbow katana sword whip casting_rod service_carbine laser_pointer clipboard calculator'],
  ['pierce', 3, 'warhammer battleaxe mace spear halberd 2h_sword longsword parang toya patrol_baton service_spanner delivery_bag durian_crate queue_stanchion kettlebell'],
]) for (const type of types.split(' ')) familyBonus[type] = { stat, step };

const known = type => type && Object.hasOwn(WEAPON_TYPE_NAMES, type);
const count = n => Number.isSafeInteger(n) && n > 0 ? n : 0;

export function readWeaponGrowth(raw) {
  const state = { kills: {}, bosses: {}, forms: {} };
  if (!raw?.kills) return state;
  for (const type of Object.keys(raw.kills)) {
    if (!known(type)) continue;
    const kills = count(raw.kills[type]);
    if (!kills) continue;
    state.kills[type] = kills;
    const bosses = Math.min(kills, count(raw.bosses?.[type]));
    if (bosses) state.bosses[type] = bosses;
    const form = raw.forms?.[type];
    const rank = count(form?.rank), step = SETTINGS[rank - 1];
    if (step && kills >= step.kills && bosses >= step.bosses && typeof form.path === 'string' && Object.hasOwn(INSETS, form.path))
      state.forms[type] = { rank, path: form.path };
  }
  return state;
}

export function weaponGift(type, magic) {
  return familyBonus[type] || { stat: magic ? 'magPct' : 'atkPct', step: 2 };
}

// These are flat percentage points, after mastery, quality and refine.
export function evolvedBonuses(equipment, item, current) {
  const type = item?.equip?.weaponType;
  const form = type && equipment.weaponGrowth?.forms[type];
  if (!form) return current;
  const out = { ...current };
  for (const { stat, step } of [weaponGift(type, item.equip.combatType === 'magic'), INSETS[form.path]]) {
    out[stat] = (out[stat] || 0) + form.rank * step;
  }
  return out;
}

// Twin weapons share a family. A mixed pair, such as a Monk's two grips,
// earns one defeat in each family. Keep it out of trial and arena scenes.
function wielded(game) {
  const eq = game.equipment;
  return [eq.get('weapon'), eq.get('shield')];
}

export function noteWeaponKill(game, npc) {
  if (npc.ally || npc.townGuard || game.arenaDuel || game.pvpScene || !game.player.alive) return;
  const state = game.equipment.weaponGrowth;
  if (!state) return;
  let previous;
  for (const id of wielded(game)) {
    const type = weaponTypeOf(id);
    if (!known(type) || type === previous) continue;
    previous = type;
    const kills = state.kills[type] = (state.kills[type] || 0) + 1;
    const boss = npc.def?.boss && !npc.temporary;
    if (boss) state.bosses[type] = (state.bosses[type] || 0) + 1;
    const bosses = state.bosses[type] || 0;
    const next = SETTINGS[state.forms[type]?.rank || 0];
    if (next && kills >= next.kills && bosses >= next.bosses &&
        (kills === next.kills || (boss && bosses === next.bosses))) {
      game.msg(`Weapon evolution · Your ${WEAPON_TYPE_NAMES[type]} have earned the ${next.name} setting. Open Weapon evolution to forge it.`, 'level');
      game.saveSoon = true;
    }
  }
}

export function growthPlan(game, type) {
  const state = game.equipment.weaponGrowth;
  const id = known(type) && wielded(game).find(item => weaponTypeOf(item) === type);
  if (!id || !state) return null;
  const rank = state.forms[type]?.rank || 0, path = state.forms[type]?.path;
  const kills = state.kills[type] || 0, bosses = state.bosses[type] || 0;
  const next = SETTINGS[rank];
  const materials = next?.cost.map(([item, qty]) => ({ item, qty, have: game.inventory.count(item) })) || [];
  const blocked = !game.player.alive || game.arenaDuel || game.pvpScene || game.casting || game.armedAbility || game._strikeAb || game.queuedAbility || game._queuedAbilityArm;
  const ready = !!next && !blocked && kills >= next.kills && bosses >= next.bosses && materials.every(m => m.have >= m.qty);
  return { type, id, rank, path, kills, bosses, next, materials, blocked: !!blocked, ready };
}

// Re-read the exact setting and materials on commit. A stale second tap
// cannot consume the costs for the next rank or change the other hand.
export function setWeaponForm(game, expected, path, forge) {
  if (!expected || !Object.hasOwn(INSETS, path)) return false;
  const plan = growthPlan(game, expected.type);
  if (!plan || plan.blocked || plan.id !== expected.id || plan.rank !== expected.rank || plan.path !== expected.path) return false;
  if (forge ? !plan.ready : (!plan.rank || path === plan.path)) return false;
  const rank = plan.rank + (forge ? 1 : 0);
  const state = game.equipment.weaponGrowth;
  const bag = game.inventory;
  const held = forge && bag.hold();
  try {
    // Costs are distinct, checked just above, and removed synchronously.
    if (forge) for (const { item, qty } of plan.materials) bag.remove(item, qty);
    state.forms = { ...state.forms, [plan.type]: { rank, path } };
    game.saveSoon = true;
  } finally {
    if (held) bag.release();
  }
  game.bus.emit('equipment');
  game.msg(`Your ${WEAPON_TYPE_NAMES[plan.type]} now carry the ${INSETS[path].name} ${SETTINGS[rank - 1].name}.`, 'level');
  return true;
}
