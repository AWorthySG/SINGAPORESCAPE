import { PATTERNS } from '../data/islandlife.js';
import { ITEMS } from '../data/items.js';

export const LOOK_SLOTS = [['head', 'Hat'], ['cape', 'Cape']];
const colours = new Map(PATTERNS.map((pattern) => [pattern.id, pattern]));

export function readAppearance(data) {
  const look = {};
  // Keep legacy weapon selections in saves while the hero wears its actual weapon.
  for (const slot of ['head', 'cape', 'weapon']) {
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
  const look = game.appearance || {};
  const resolve = (slot) => {
    const equipped = game.equipment.get(slot);
    if (look[slot] === 'equipped' || (!look[slot] && ITEMS[equipped]?.aworthy)) return equipped;
    return look[slot];
  };
  const head = resolve('head'), cape = resolve('cape');
  const crest = !!ITEMS[game.equipment.get('body')]?.aworthy;
  if (!head && !cape && !crest && !Object.keys(look).length) return null;
  return { head, cape, dye: colours.get(look.dye), ...(crest ? { crest } : {}) };
}
