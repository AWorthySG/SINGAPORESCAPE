import { PATTERNS } from '../data/islandlife.js';
import { ITEMS } from '../data/items.js';
import { isQuiver } from './equipment.js';

export const LOOK_SLOTS = [['head', 'Hat'], ['cape', 'Cape']];
const colours = new Map(PATTERNS.map((pattern) => [pattern.id, pattern]));

export function readAppearance(data) {
  const look = {};
  // Keep legacy weapon selections in saves while the hero wears its actual weapon.
  for (const slot of ['head', 'cape', 'weapon']) {
    const id = data?.[slot];
    if (id === 'equipped' || (id === 'class' && slot !== 'weapon') || (ITEMS[id]?.equip?.slot === slot && !ITEMS[id].tool)) look[slot] = id;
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
  const gear = game.equipment;
  const resolve = (slot) => {
    const selected = look[slot];
    if (selected === 'class') return null;
    return !selected || selected === 'equipped' ? gear.get(slot) : selected;
  };
  const head = resolve('head'), cape = resolve('cape');
  const body = gear.get('body'), legs = gear.get('legs'), hands = gear.get('hands'), feet = gear.get('feet');
  const amulet = gear.get('amulet'), ring = gear.get('ring');
  const off = gear.get('shield');
  const quiver = isQuiver(off) ? off : null;
  // An off-hand weapon already follows the held weapon animation.
  const shield = !quiver && ITEMS[off]?.equip?.slot === 'shield' ? off : null;
  const dye = colours.get(look.dye);
  if (!head && !cape && !body && !legs && !hands && !feet && !shield && !quiver && !amulet && !ring && !dye) return null;
  const crest = ITEMS[body]?.aworthy;
  return { head, cape, body, legs, hands, feet, amulet, ring, shield, quiver, dye, ...(crest ? { crest: true } : {}) };
}
