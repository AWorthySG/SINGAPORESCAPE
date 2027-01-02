import { ITEMS, gearSignature } from '../data/items.js';
import { SIGNATURE_BOSS_IDS } from '../data/npcs.js';
import { trophyPool } from './bossexchange.js';
import { gearSkillLevel } from './gear.js';
import { signatureDesign, signatureSteps } from './signaturetiers.js';

// A signature can have moved to another lair when drop levels changed.
// Compute sources once, on demand, from the same tables as the exchange.
const sources = new Map();
export function signatureBosses(id) {
  const design = signatureDesign(id);
  if (!design) return [];
  if (!sources.has(design)) {
    sources.set(design, Object.freeze(SIGNATURE_BOSS_IDS.filter(boss => trophyPool(boss).includes(design))));
  }
  return sources.get(design);
}

export function signaturePlan(game, id, boss) {
  const design = signatureDesign(id);
  if (!design) return null;
  const { equipment, inventory, skills } = game;
  const tier = equipment.signatureTier(id);
  const steps = signatureSteps(design);
  const next = steps.find(s => s.level > tier);
  const current = steps.find(s => s.level === tier);
  const owned = equipment.get('weapon') === id || equipment.get('shield') === id || inventory.count(id) > 0;
  const classId = gearSignature(ITEMS[id]).classId;
  const ownClass = game.jobClass === classId;
  const bosses = signatureBosses(design);
  const credit = bosses.includes(boss) ? (game.trophyExchange?.[boss]?.credit ?? 0) : 0;
  const plan = { design, current, next, owned, ownClass, classId, bosses, credit, ready: false };
  if (!next) return plan;
  const eq = ITEMS[design].equip;
  const required = Object.keys(eq.req || {});
  if (!required.length) required.push(({ dance: 'agility', magic: 'magic', ranged: 'ranged' })[eq.combatType] || 'attack');
  const levels = ['combat', ...required].map(skill => ({ skill, value: gearSkillLevel(skills, skill) }));
  const materials = inventory.count(next.material);
  const ready = owned && ownClass && credit >= 1 && materials >= 1 && levels.every(l => l.value >= next.level);
  return { ...plan, levels, materials, ready };
}

// Even a second tap from an old window must authorise this exact step.
export function upgradeSignature(game, id, boss, expectedLevel) {
  const plan = signaturePlan(game, id, boss);
  if (!plan?.ready || plan.next.level !== expectedLevel) return false;
  const bag = game.inventory, held = bag.hold();
  try {
    if (bag.remove(plan.next.material, 1) !== 1) return false;
    game.trophyExchange[boss].credit--;
    game.equipment.signatureTiers = { ...game.equipment.signatureTiers, [plan.design]: expectedLevel };
    game.saveSoon = true;
  } finally {
    if (held) bag.release();
  }
  game.bus.emit('equipment');
  game.bus.emit('trophyExchange', boss);
  game.msg(`${ITEMS[id].name} upgraded to ${plan.next.name} (Lv ${expectedLevel}).`, 'level');
  return true;
}
