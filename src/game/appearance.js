import { PATTERNS } from '../data/islandlife.js';
import { ITEMS } from '../data/items.js';

export const LOOK_SLOTS = [['head', 'Hat'], ['cape', 'Cape'], ['weapon', 'Weapon']];
const colours = new Map(PATTERNS.map((pattern) => [pattern.id, pattern]));

export function readAppearance(data) {
  const look = {};
  for (const [slot] of LOOK_SLOTS) {
    const id = data?.[slot];
    if (id === 'equipped' || (ITEMS[id]?.equip?.slot === slot && !ITEMS[id].tool)) look[slot] = id;
  }
  if (colours.has(data?.dye)) look.dye = data.dye;
  return look;
}

export function wardrobeItems(game) {
  return new Set([
    ...(game.discovery?.items || []), ...Object.values(game.equipment.slots),
    ...game.inventory.slots.filter(Boolean).map((s) => s.id), ...game.bank.items.map((s) => s.id),
    ...Object.values(game.appearance || {}),
  ]);
}

export function dyeChoices(known) {
  return PATTERNS.filter((pattern) => known.has(pattern.dye) || known.has(pattern.id));
}

export function visibleAppearance(game) {
  const look = game.appearance;
  if (!look || !Object.keys(look).length) return null;
  const resolve = (slot) => look[slot] === 'equipped' ? game.equipment.get(slot) : look[slot];
  return { head: resolve('head'), cape: resolve('cape'), weapon: resolve('weapon'), dye: colours.get(look.dye) };
}
