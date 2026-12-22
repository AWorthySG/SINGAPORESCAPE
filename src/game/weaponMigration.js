// Version-one saves can name equipment which no longer exists in ITEMS.
// Translate those ids before the bag, bank and outfit readers validate them.
import { COMBAT_METALS, ITEMS } from '../data/items.js';
import { CLASS_BY_ID, equivalentWeapon, weaponsOfType } from '../data/classes.js';
import { HIGH_TIERS } from '../data/aworthyEquipment.js';
import { fieldGearId } from '../data/fieldMaterials.js';
import { GLYPH_KINDS, MAX_TIER, MAX_EMPOWER, SHARD, empowerCost, glyphId, glyphPower } from '../data/enchanting.js';
import { canDualPair, canDualWield, offhandBlocked } from './equipment.js';
import { ENCHANT_STEP, MAX_ENCHANTS } from './mastery.js';

// A character who has yet to choose a class still needs a real item in
// each stack. Match its former fighting style until a class is chosen.
const fallback = { parang: 'sword', kerambit: 'dagger', toya: 'mace', crossbow: 'longbow', chakram: 'shuriken' };
const tiers = new Set([...COMBAT_METALS, ...HIGH_TIERS.map(t => t.key), 'aworthy']);
const magic = new Set(['orb', 'censer', 'wand']);
const list = value => Array.isArray(value) ? value : [];
const count = n => Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
const baseId = id => id.startsWith('fieldwork_') && id.endsWith('_kit') ? id.slice(10, -4) : id;

function replacement(id, type) {
  const base = baseId(id);
  const tier = base === 'breakwater_crossbow' ? 'rune' : base.split('_', 1)[0];
  let next = tier + '_' + (type === 'shortbow' ? 'bow' : type);
  // Wooden bows, wands and staves have named early tiers. Use the same
  // level ladder as class drops, avoiding signatures and unique rewards.
  if (ITEMS[next]?.equip?.weaponType !== type) {
    next = equivalentWeapon(ITEMS[base] ? base : tier + '_sword', type);
    if (ITEMS[next]?.equip?.weaponType !== type) next = weaponsOfType(type)[0];
  }
  return id !== base && ITEMS[fieldGearId(next)]?.fieldBase === next ? fieldGearId(next) : next;
}

export function retiredWeaponId(id, classId) {
  if (typeof id !== 'string') return id;
  const base = baseId(id), at = base.indexOf('_'), type = base.slice(at + 1);
  if (!Object.hasOwn(fallback, type) || (!tiers.has(base.slice(0, at)) && base !== 'breakwater_crossbow')) return id;
  const cls = CLASS_BY_ID[classId];
  return replacement(id, cls?.weapon || fallback[type]);
}

function bank(data, id, qty, q) {
  if (!qty) return;
  if (!Array.isArray(data.bank)) data.bank = [];
  data.bank.push(q ? { id, qty, q } : { id, qty });
}

// Outfits are references, often several to the very same piece. When a
// retained magic weapon is used only in an outfit, exchange one matching
// copy if owned. Leave every unrelated spare available for trading.
function exchangeCopy(data, id, q, next) {
  for (const slots of [data.inventory, data.bank]) {
    const copy = list(slots).find(s => s?.id === id && (s.q || null) === q && count(s.qty));
    if (!copy) continue;
    if (copy.qty > 1) {
      copy.qty--;
      slots.push({ ...copy, id: next, qty: 1 });
    } else copy.id = next;
    return true;
  }
  return false;
}

// Higher stars and stronger enchant lines win when old and current designs
// share a destination. A twin keeps two records only on a dual-wield family.
function transferUpgrades(data, old, next) {
  const eq = data.equipment;
  if (eq) {
    for (const key of ['_upgrades', '_refines', '_offRefines', '_enchants', '_offEnchants', '_quality']) {
      const src = eq[key];
      if (!src || !Object.hasOwn(src, old)) continue;
      const target = key.startsWith('_off') && !canDualWield(next, data.jobClass)
        ? key === '_offRefines' ? '_refines' : '_enchants' : key;
      const dest = eq[target] ||= {};
      const a = dest[next], b = src[old];
      if (key === '_quality') {
        dest[next] = Array.from({ length: 5 }, (_, i) => count(a?.[i]) + count(b?.[i]));
      } else if (target === '_enchants' || target === '_offEnchants') {
        const valid = line => line && Object.hasOwn(ENCHANT_STEP, line.stat) && count(line.value);
        const lines = [...list(a).filter(valid).slice(0, MAX_ENCHANTS), ...list(b).filter(valid).slice(0, MAX_ENCHANTS)];
        const worth = l => l.value / ENCHANT_STEP[l.stat];
        if (lines.length > MAX_ENCHANTS) lines.sort((l, r) => worth(r) - worth(l));
        dest[next] = lines.slice(0, MAX_ENCHANTS);
      } else dest[next] = Math.max(count(a), count(b));
      delete src[old];
    }
  }
  const glyphs = data.enchanting?.glyphs;
  if (!Array.isArray(glyphs?.[old])) return;
  const valid = id => list(glyphs[id]).filter(g => GLYPH_KINDS[g?.k]?.side === 'offence'
    && Number.isInteger(g.t) && g.t > 0 && g.t <= MAX_TIER).slice(0, 2)
    .map(g => ({ k: g.k, t: g.t, e: Math.min(MAX_EMPOWER, count(g.e)) }));
  const all = [...valid(next), ...valid(old)];
  if (all.length > 2) all.sort((a, b) => glyphPower(b.t, b.e) - glyphPower(a.t, a.e));
  glyphs[next] = all.slice(0, 2);
  delete glyphs[old];
  for (const g of all.slice(2)) {
    bank(data, glyphId(g.k, g.t), 1);
    for (let i = 0; i < g.e; i++) bank(data, SHARD, empowerCost(g.t, i));
  }
}

function transferFamily(eq, old, next) {
  const mastery = eq?._mastery, from = 'weapon:' + old, to = 'weapon:' + next;
  if (mastery && Object.hasOwn(mastery, from)) {
    mastery[to] = eq._masteryXp ? count(mastery[to]) + count(mastery[from]) : Math.max(count(mastery[to]), count(mastery[from]));
    delete mastery[from];
  }
  const growth = eq?._weaponGrowth;
  for (const values of [growth?.kills, growth?.bosses]) {
    if (!values || !Object.hasOwn(values, old)) continue;
    values[next] = count(values[next]) + count(values[old]);
    delete values[old];
  }
  const forms = growth?.forms;
  if (forms?.[old]) {
    if (count(forms[old].rank) > count(forms[next]?.rank)) forms[next] = forms[old];
    delete forms[old];
  }
}

// The normal inventory and bank readers already merge stacks by quality.
// A kit or home chest instead keeps just one entry per id.
function mergeStacks(items) {
  const first = new Map();
  return items.filter(s => {
    if (!s?.id || !count(s.qty)) return true;
    const held = first.get(s.id);
    if (!held) { first.set(s.id, s); return true; }
    held.qty += s.qty;
    return false;
  });
}

export function migrateWeaponSave(data) {
  const cls = CLASS_BY_ID[data.jobClass], eq = data.equipment;
  const swaps = new Map(), families = new Map(), equipped = new Set();
  const convert = id => {
    const next = retiredWeaponId(id, data.jobClass);
    if (next !== id) swaps.set(id, next);
    return next;
  };
  const change = (obj, key) => {
    const old = obj?.[key];
    if (typeof old === 'string') obj[key] = convert(old);
  };
  // Wands, orbs and censers remain real class weapons. Never convert a
  // player's collection of those designs just because they are in storage.
  const hand = (id, quality, worn) => {
    if (typeof id !== 'string') return id;
    const type = ITEMS[id]?.equip?.weaponType;
    if (cls?.style !== 'magic' || !magic.has(type) || type === cls.weapon) return convert(id);
    const next = replacement(id, cls.weapon), q = quality || null, key = id + '|' + q;
    if (worn || (!equipped.has(key) && exchangeCopy(data, id, q, next))) {
      equipped.add(key);
      swaps.set(id, next);
      families.set(type, cls.weapon);
    }
    return next;
  };
  const blocked = (main, off) => !!off && ITEMS[off] && (!main || ITEMS[main])
    && (offhandBlocked(main, off, data.jobClass) || (ITEMS[off].equip?.slot === 'weapon' && !canDualPair(main, off, data.jobClass)));
  if (eq && typeof eq === 'object') {
    const { weapon, shield } = eq;
    if (weapon) eq.weapon = hand(weapon, eq._slotQuality?.weapon, true);
    if (shield) eq.shield = hand(shield, eq._slotQuality?.shield, true);
    if ((eq.weapon !== weapon || eq.shield !== shield) && blocked(eq.weapon, eq.shield)) {
      bank(data, eq.shield, 1, eq._slotQuality?.shield);
      eq.shield = null;
      if (eq._slotQuality) delete eq._slotQuality.shield;
    }
  }
  for (const { gear } of list(data.loadouts).filter(Boolean)) {
    if (!gear) continue;
    const main = gear.weapon?.id, off = gear.shield?.id;
    for (const piece of [gear.weapon, gear.shield]) if (piece?.id) piece.id = hand(piece.id, piece.q, false);
    if ((main !== gear.weapon?.id || off !== gear.shield?.id) && blocked(gear.weapon?.id, gear.shield?.id)) gear.shield = null;
  }

  for (const slots of [data.inventory, data.bank, data.home?.chest, data.play?.grave?.items]) {
    for (const row of list(slots)) change(row, 'id');
  }
  change(data.appearance, 'weapon');
  for (const kit of list(data.bankKits)) for (const row of list(kit?.items)) change(row, 'id');
  if (Array.isArray(data.bankKeep)) data.bankKeep = data.bankKeep.map(convert);
  if (Array.isArray(data.discovery?.items)) data.discovery.items = data.discovery.items.map(convert);
  for (const rows of [data.trainingPlan?.loot, ...Object.values(data.collection?.log || {})]) {
    for (const old of Object.keys(rows || {})) {
      const next = convert(old);
      if (old !== next) {
        rows[next] = count(rows[next]) + count(rows[old]);
        delete rows[old];
      }
    }
  }
  const gear = data.trainingPlan?.gear;
  for (const old of Object.keys(gear || {})) {
    const next = convert(old);
    if (old === next) continue;
    const dest = gear[next] ||= {};
    for (const [q, n] of Object.entries(gear[old] || {})) if (q === '-' || /^[a-z]+$/.test(q)) dest[q] = count(dest[q]) + count(n);
    delete gear[old];
  }
  for (const map of [eq?._mastery, eq?._refines, eq?._offRefines, eq?._enchants, eq?._offEnchants, eq?._upgrades, eq?._quality, data.enchanting?.glyphs]) {
    for (const old of Object.keys(map || {})) convert(old);
  }
  for (const [old, next] of swaps) {
    transferUpgrades(data, old, next);
    // Very early saves stored one mastery record per item, before families.
    if (eq?._mastery && Object.hasOwn(eq._mastery, old)) {
      eq._mastery[next] = Math.max(count(eq._mastery[next]), count(eq._mastery[old]));
      delete eq._mastery[old];
    }
  }
  for (const [old, type] of Object.entries(fallback)) {
    if (eq?._mastery?.['weapon:' + old] || eq?._weaponGrowth?.kills?.[old]) families.set(old, cls?.weapon || type);
  }
  for (const [old, next] of families) transferFamily(eq, old, next);
  if (!swaps.size && !families.size) return false;
  for (const kit of list(data.bankKits)) if (Array.isArray(kit?.items)) kit.items = mergeStacks(kit.items);
  if (Array.isArray(data.home?.chest)) data.home.chest = mergeStacks(data.home.chest);
  if (Array.isArray(data.play?.grave?.items)) data.play.grave.items = mergeStacks(data.play.grave.items);
  return true;
}
