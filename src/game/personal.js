// A city flat is a collection of decorative replicas. It never takes items
// out of circulation or turns a visitor's room into a source of equipment.
import { CON_TIERS } from '../data/construction.js';
import { ITEMS } from '../data/items.js';
import { PET_BY_ID } from './pets.js';
import { readPetWalks } from './petWalks.js';
import { MEDALS, cupTier } from './neighbourhoodGames.js';

export const PROPERTIES = [
  ['Rental room', 0, 4, '#ffdbac', 'Geylang'],
  ['3-room HDB', 2500, 6, '#a8dbcd', 'Ang Mo Kio'],
  ['4-room HDB', 10000, 7, '#bad8f1', 'Tampines'],
  ['Executive maisonette', 30000, 8, '#d8c5ee', 'Bishan'],
  ['Condominium', 90000, 9, '#aee1e9', 'Marina Bay'],
  ['Landed house', 250000, 10, '#bddfa6', 'Katong'],
  ['Good Class Bungalow', 1000000, 12, '#f7c6ba', 'Bukit Timah'],
];
export const FURNITURE = CON_TIERS.map(t => t.furniture);
export const OUTFITS = [
  ['Class outfit'], ['School uniform', 'tuition_teacher'], ['National service', 'ns_regular'],
  ['FBT shorts', 'personal_trainer'], ['Hawker apron', 'hawker'], ['Lions jersey', 'personal_trainer'],
  ['Festive batik', 'tailor'], ['Orchard Christmas', 'bubble_tea_barista'], ['Hydra defender', 'knight'],
];
export const FINISHES = [
  ['Original', ''], ['Kaya jade', 'sepia(1) hue-rotate(108deg) saturate(3) brightness(1.12)'],
  ['Orchid', 'sepia(1) hue-rotate(244deg) saturate(3.6) brightness(1.09)'],
  ['Tiger gold', 'sepia(1) saturate(3.7)'], ['Moon silver', 'saturate(.07) brightness(1.35)'],
  ['Chilli red', 'sepia(1) hue-rotate(308deg) saturate(5.2)'],
  ...MEDALS.map((m, i) => [m.finish, m.tint, i + 1]),
];
export function finishAvailable(g, i) {
  const required = FINISHES[i]?.[2];
  return !!FINISHES[i] && (!required || cupTier(g) >= required);
}
export const COATS = [
  ['Natural', ''], ['Sakura', 'hue-rotate(312deg) saturate(1.5)'],
  ['Lagoon', 'hue-rotate(150deg) saturate(1.35)'], ['Lime', 'hue-rotate(60deg) saturate(1.3)'],
  ['Moonstone', 'grayscale(.85) brightness(1.4)'],
];
export const TRAITS = [
  ['Loyal', 'Grilled fish', 'Heal 15% of maximum HP'],
  ['Curious', 'Meals healing 10+ HP', 'Restore 30 SP'],
  ['Playful', 'Snacks', 'Restore 20% special energy'],
];
export const MARKINGS = ['Plain', 'Pearl spots', 'Gold stripes'];
export const ACCESSORIES = ['None', 'Ribbon', 'Crown', 'Halo'];
const bounded = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max ? n : 0;
const list = a => Array.isArray(a) ? a : [];
const pet = id => typeof id === 'string' && Object.hasOwn(PET_BY_ID, id);
export const roomItem = id => typeof id === 'string' && /^[a-z0-9_]{1,90}$/.test(id) && Object.hasOwn(ITEMS, id) &&
  (FURNITURE.includes(id) || !!ITEMS[id].equip || ITEMS[id].tags?.includes('raw') || id.startsWith('raw_'));
export function readRoom(data) {
  const p = bounded(data?.p, PROPERTIES.length - 1);
  const t = [];
  for (const row of list(data?.t).slice(0, PROPERTIES[p][2])) {
    if (!Array.isArray(row) || !roomItem(row[0])) continue;
    t.push([row[0], bounded(row[1], 100), bounded(row[2], 100)]);
  }
  return { p, t };
}
function companion(id, data) {
  const code = [...id].reduce((n, c) => n + c.charCodeAt(0), 0);
  return { id, bond: bounded(data?.bond, 100), trait: bounded(data?.trait ?? code % 3, 2),
    coat: bounded(data?.coat ?? code % 4, 4), pattern: bounded(data?.pattern ?? (code >> 2) % 3, 2),
    accessory: bounded(data?.accessory, 3), walks: readPetWalks(data?.walks),
    nextMeal: bounded(data?.nextMeal, Number.MAX_SAFE_INTEGER) };
}
export function readPersonal(data, pets) {
  const owned = [...new Set([0, ...list(data?.owned).slice(0, PROPERTIES.length).map(i => bounded(i, PROPERTIES.length - 1))])];
  const p = owned.includes(data?.p) ? data.p : 0;
  const rooms = {};
  for (const i of owned) rooms[i] = readRoom({ p: i, t: data?.rooms?.[i] }).t;
  const family = {};
  for (const id of Object.keys(pets?.owned || {})) {
    if (pet(id) && data?.family?.[id]) family[id] = companion(id, data.family[id]);
  }
  const young = list(data?.young).slice(0, 12).filter(c => pet(c?.id) && pets?.owned[c.id]).map(c => companion(c.id, c));
  return { p, owned, rooms, family, young, child: bounded(data?.child, young.length),
    abilityAt: bounded(data?.abilityAt, Number.MAX_SAFE_INTEGER),
    outfit: bounded(data?.outfit, OUTFITS.length - 1), finish: bounded(data?.finish, FINISHES.length - 1) };
}
export const personal = g => g.personal ||= readPersonal(null, g.pets);
export function shareRoom(g) {
  const { p, rooms } = personal(g);
  return readRoom({ p, t: rooms[p] });
}
export function moveHome(g, p) {
  if (!Number.isInteger(p) || !PROPERTIES[p]) return false;
  const s = personal(g);
  if (!s.owned.includes(p)) {
    const price = PROPERTIES[p][1];
    if (g.inventory.count('coins') < price) return false;
    g.inventory.remove('coins', price);
    s.owned.push(p);
    s.rooms[p] = [];
  }
  s.p = p;
  g.saveSoon = true;
  return true;
}
export function canShow(g, id) {
  if (!roomItem(id)) return false;
  if (FURNITURE.slice(0, 3).includes(id)) return true;
  if (!FURNITURE.includes(id) && !ITEMS[id].equip) return !!g.lifePlay?.album?.[id]?.count;
  return g.inventory.count(id) > 0 || g.bank.count(id) > 0 || Object.values(g.equipment.slots).includes(id);
}
export function arrange(g, choice, x, y) {
  const s = personal(g), rows = s.rooms[s.p];
  if (![x, y].every(n => Number.isInteger(n) && n >= 0 && n <= 100)) return false;
  if (typeof choice === 'string') {
    if (!canShow(g, choice) || rows.length >= PROPERTIES[s.p][2]) return false;
    rows.push([choice, x, y]);
  } else if (Number.isInteger(choice) && rows[choice]) rows[choice] = [rows[choice][0], x, y];
  else return false;
  g.saveSoon = true;
  return true;
}
export function pal(g, id, index = 0) {
  if (!pet(id) || !g.pets?.owned[id]) return null;
  const s = personal(g);
  if (index) return s.young[index - 1]?.id === id ? s.young[index - 1] : null;
  return s.family[id] ||= companion(id);
}
export function following(g) {
  const id = g.pets?.active;
  return id && (pal(g, id, g.personal?.child) || pal(g, id));
}
export const stage = p => p.bond >= 80 ? 2 : p.bond >= 30 ? 1 : 0;
export const phase = p => ['Little', 'Grown', 'Guardian'][stage(p)];
export function bond(g, p, n) {
  const old = stage(p);
  p.bond = Math.min(100, p.bond + n);
  if (old !== stage(p)) {
    g.msg(PET_BY_ID[p.id].name + ' evolved into a ' + phase(p) + ' companion!', 'level');
    g.spawnSparkle?.(g.player, '#ffcc50', 10);
  }
  g.saveSoon = true;
}
export function mealGain(p, id) {
  const item = Object.hasOwn(ITEMS, id) && ITEMS[id];
  if (!(item?.heal > 0) || item.potion || item.tags?.includes('quest')) return 0;
  const fish = /^(grilled|cooked) /i.test(item.name);
  return [fish, item.heal >= 10, !fish && item.heal < 10][p.trait] ? 12 : 6;
}
export function feed(g, p, id) {
  const gain = mealGain(p, id);
  if (!gain || p.bond >= 100 || p.nextMeal > g.playMs || !g.inventory.count(id)) return false;
  if (g.inventory.remove(id, 1) !== 1) return false;
  p.nextMeal = Math.ceil(g.playMs + 60000);
  bond(g, p, gain);
  return true;
}
export function breed(g, a, b, roll = () => g.pets.rand()) {
  const s = personal(g);
  if (!a || !b || a === b || !stage(a) || !stage(b) || s.young.length >= 12 ||
      ![a,b].every(p => s.family[p.id] === p || s.young.includes(p)) || g.inventory.count('coins') < 250) return null;
  g.inventory.remove('coins', 250);
  const child = companion((roll() < .5 ? a : b).id, {
    trait: (roll() < .5 ? a : b).trait, pattern: (roll() < .5 ? a : b).pattern,
    coat: roll() < .05 ? 4 : (roll() < .5 ? a : b).coat,
  });
  s.young.push(child);
  g.saveSoon = true;
  return child;
}
export function assist(g) {
  const p = following(g), s = personal(g);
  if (!p || !stage(p) || s.abilityAt > g.playMs || g.pvpScene || g.arenaDuel || g.waves?.active ||
      !g.player?.alive || g._inCombat()) return false;
  if (p.trait === 0) {
    if (g.player.hp >= g.maxHp()) return false;
    g.player.heal(Math.ceil(g.maxHp() * .15), g.maxHp());
    g.bus.emit('hp');
  } else if (p.trait === 1) {
    if (g.skillPoints >= 100) return false;
    g.skillPoints = Math.min(100, g.skillPoints + 30);
    g.bus.emit('ability');
  } else {
    if (g.specEnergy >= 100) return false;
    g.specEnergy = Math.min(100, g.specEnergy + 20);
    g.bus.emit('spec');
  }
  s.abilityAt = Math.ceil(g.playMs) + (stage(p) === 2 ? 180000 : 300000);
  g.spawnSparkle?.(g.player, '#71e1d4', 10);
  g.saveSoon = true;
  return true;
}
export function outfitOptions(g) {
  return { outfitClass: OUTFITS[g.personal?.outfit]?.[1], costume: g.personal?.outfit,
    weaponTint: finishAvailable(g, g.personal?.finish) ? FINISHES[g.personal.finish][1] : undefined };
}
