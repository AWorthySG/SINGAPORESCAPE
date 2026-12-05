// The portrait and the Compendium share these names and icons. Counts come
// from the active combat state, so two kinds of damage can show side by side.
import { ELEMENTS } from '../data/magic.js';
import { FISHER_BLEED } from '../data/professions.js';
import { GLYPH_FX } from '../data/enchanting.js';
import { OPEN_WOUNDS } from './combat.js';

const pct = (share) => Math.round(100 * share);

export const DEBUFFS = [
  { id: 'poison', name: 'Poison', icon: '☠', group: 'damage',
    desc: 'Daggers can poison a foe. Each stack deals damage once a second for 8 seconds, up to 5 stacks.' },
  { id: 'bleed', name: 'Bleed', icon: '🩸', group: 'damage',
    desc: 'Claws and bleeding abilities wound a foe. Each stack deals damage once a second for 4 seconds, up to 3 stacks.' },
  { id: 'barbed-hook', name: 'Barbed Hook', icon: '🪝', group: 'damage',
    desc: `A Fisher’s direct hit adds a bleed dealing ${pct(FISHER_BLEED.share)}% of that hit each second. Hits refresh all stacks for ${FISHER_BLEED.secs} seconds, up to ${FISHER_BLEED.stacks} stacks.` },
  { id: 'ignite', name: 'Ignite', icon: '🔥', group: 'damage',
    desc: `Spell burns last ${ELEMENTS.fire.ignite.secs} seconds and stack up to ${ELEMENTS.fire.ignite.max}. They pulse twice a second and flare again when the foe takes damage. Burns can critically hit.` },
  { id: 'holy-fire', name: 'Holy Fire Burn', icon: '🕯️', group: 'damage',
    desc: 'Censers and some class abilities leave a holy burn that deals damage once a second for 5 seconds. Up to 50 stacks.' },
  { id: 'ember', name: 'Ember', icon: '🟠', group: 'damage',
    desc: `An Ember glyph or charm can leave a burn that damages the foe each second for ${GLYPH_FX.ember.secs} seconds. Up to ${GLYPH_FX.ember.stacks} stacks.` },
  { id: 'venom', name: 'Venom', icon: '🧪', group: 'damage',
    desc: `A Venom glyph or charm can leave a poison that damages the foe each second for ${GLYPH_FX.venom.secs} seconds. Up to ${GLYPH_FX.venom.stacks} stacks.` },
  { id: 'brand', name: 'Brand', icon: '🔆', group: 'damage',
    desc: `The Holy Fire spell marks its target for 6 seconds. At ${ELEMENTS.holyfire.brand.max} marks, the hit repeats on the target and nearby foes, then clears the brands.` },
  { id: 'cinders', name: 'Cinders', icon: '🌫️', group: 'damage',
    desc: 'Ash marks a foe for 6 seconds. If it dies while branded, Ignited or burning with Holy Fire, it erupts for 30% of the killing blow within 2 tiles.' },
  { id: 'boss-poison', name: 'Boss Poison', icon: '☠', group: 'damage',
    desc: 'Some bosses poison you, draining life each game tick. The move determines the damage and duration.' },
  { id: 'boss-bleed', name: 'Boss Bleed', icon: '🩸', group: 'damage',
    desc: 'Some boss attacks leave you bleeding, draining life each game tick. The move determines the damage and duration.' },
  { id: 'boss-burn', name: 'Boss Burn', icon: '🔥', group: 'damage',
    desc: 'Some bosses set you alight, draining life each game tick. The move determines the damage and duration.' },
  { id: 'boss-chill', name: 'Boss Chill', icon: '🧊', group: 'damage',
    desc: 'A boss’s cold attack can drain your life each game tick. The move determines the damage and duration.' },
  { id: 'chill', name: 'Chill', icon: '❄', group: 'control',
    desc: `A chilled foe moves and attacks more slowly, and its regular attacks deal ${pct(ELEMENTS.water.chill)}% less damage. Water and Chaos spells, Frost glyphs and certain ammunition can apply it.` },
  { id: 'dazzle', name: 'Dazzle', icon: '☀️', group: 'control',
    desc: `Radiance dazzles foes for 3 seconds. They have an extra ${pct(ELEMENTS.radiance.dazzle.miss)}% chance to miss, halved for charging heavy attacks.` },
  { id: 'stun', name: 'Stun', icon: '💫', group: 'control',
    desc: 'A stunned foe’s regular attacks are delayed, and most sources interrupt a heavy attack it was preparing. Getting caught stealing from a stall briefly stops your own movement and actions.' },
  { id: 'root', name: 'Root', icon: '⛓️', group: 'control',
    desc: 'Some boss moves bind you to the tile you are on. Your walk stops until the hold expires.' },
  { id: 'open-wounds', name: 'Open Wounds', icon: '💢', group: 'vulnerability',
    desc: `The Brawler opens wounds that increase the damage you deal to the foe by ${pct(OPEN_WOUNDS.per)}% per stack, up to ${OPEN_WOUNDS.max}. They fade about 8 seconds after the last hit.` },
  { id: 'shatter', name: 'Shatter', icon: '🪨', group: 'vulnerability',
    desc: `Earth cracks a foe’s armour for 6 seconds. Each stack grants ${ELEMENTS.earth.shatter.per}% armour pierce against it from any combat style, up to ${ELEMENTS.earth.shatter.max} stacks. Thick-hided bosses are more susceptible.` },
  { id: 'hex', name: 'Hex', icon: '🌑', group: 'vulnerability',
    desc: `Dark curses a foe for 6 seconds. You deal ${ELEMENTS.dark.hex.per}% more damage per stack with any combat style, up to ${ELEMENTS.dark.hex.max} stacks.` },
  { id: 'sunder', name: 'Sunder', icon: '🛡️', group: 'vulnerability',
    desc: 'Armour-breaking skills make the foe take more damage from you for 6 seconds. The bonus depends on the skill and is stronger against thick-hided bosses.' },
  { id: 'exposed', name: 'Exposed', icon: '✦', group: 'vulnerability',
    desc: 'Solving a boss mechanic opens a short window to hit it harder. Champions also take 25% more damage for 2.4 seconds after a heavy strike.' },
];

const byId = Object.fromEntries(DEBUFFS.map((effect) => [effect.id, effect]));

export const debuffCaption = ({ name, stacks }) => `${name}${stacks > 1 ? ` ×${stacks}` : ''}`;

/** Every active effect on this foe, with its actual stack count. */
export function foeDebuffs(game, foe) {
  if (!foe || foe.alive === false || foe.hp <= 0) return [];
  const now = game.tickCount, wounds = foe.wounds;
  const active = [];
  const add = (id, stacks) => {
    if (stacks > 0) active.push({ ...byId[id], stacks });
  };
  add('poison', wounds?.poison?.length);
  add('bleed', wounds?.bleed?.length);
  add('barbed-hook', wounds?.fisherBleed?.length);
  add('ignite', foe.ignite?.burns?.length);
  add('holy-fire', wounds?.holyfire?.length);
  add('ember', foe._emberBurns?.length);
  add('venom', foe._venomDoses?.length);
  if (foe.brand?.until > now) add('brand', foe.brand.n);
  if (foe.ashUntil > now) add('cinders', 1);
  if (foe.slowTicks > 0) add('chill', 1);
  if (foe.dazzleUntil > now) add('dazzle', 1);
  if (foe.stunTicks > 0) add('stun', 1);
  if (now - (foe.openWoundsAt || 0) <= OPEN_WOUNDS.fadeTicks) add('open-wounds', foe.openWounds);
  if (foe.shatter?.until >= now) add('shatter', foe.shatter.n);
  if (foe.hex?.until >= now) add('hex', foe.hex.n);
  if (foe.sunderUntil > now) add('sunder', 1);
  if (foe.mechOpeningUntil > now) add('exposed', 1);
  return active;
}
