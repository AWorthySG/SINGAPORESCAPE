// What a fighter looks like in live PvP. Cosmetic only: nothing here ever
// reaches liveCombat's numbers. Two parts:
//  - the equipped Arena look ({ title?, badge?, frame? }), chosen in the
//    Arena and kept in this browser (getEquippedLook / setEquippedLook).
//    Ranked season rewards are stored as their ids ('title-gold',
//    'badge-gold', 'frame-gold'; describeCosmetic in liveRanked.js names
//    them) and equipped from the ladder panel (src/ui/liveLadder.js);
//  - the carry-over from the RPG character (buildCarryLook): their hero
//    class and worn weapon and armour, combat and total level, and a few
//    earned badges.
// The client sends the result once per connection as { type: 'look', look }
// and the room copies it, after sanitiseLook, into fighter.look in frames.
// A message to the room must stay within 256 characters (older v3 rooms
// close the socket on anything longer), so fitLook trims the least
// important parts first.
import { VALID_CLASSES } from './rules.js';
import { describeCosmetic } from './liveRanked.js';

const KEY = 'singaporescape:arena:look:v1';
export const LOOK_LIMIT = 220;
// Badges in display order: counter id -> label. Each is a number from the
// saved game; zero means not earned and is left out.
export const LOOK_BADGES = {
  bosses: 'Bosses slain', quests: 'Quests done', gate: 'Endless Gate wave', slayer: 'Slayer tasks', feats: 'Achievements',
};
const OUTFIT = ['weapon', 'body', 'head'];

const local = () => { try { return globalThis.localStorage || null; } catch { return null; } };

// `storage` is for tests and the ladder panel; it defaults to localStorage.
export function getEquippedLook(storage = local()) {
  try {
    const raw = JSON.parse(storage?.getItem(KEY) || '{}');
    return raw && typeof raw === 'object' ? pickEquipped(raw) : {};
  } catch { return {}; }
}

export function setEquippedLook(patch, storage = local()) {
  const next = { ...getEquippedLook(storage), ...(patch || {}) };
  for (const key of Object.keys(next)) if (next[key] == null || next[key] === '') delete next[key];
  const clean = pickEquipped(next);
  try { storage?.setItem(KEY, JSON.stringify(clean)); } catch { /* private window: keep it for now only */ }
  return clean;
}

const text = (v, max = 32) => typeof v === 'string'
  ? v.replace(/[^\p{L}\p{N} '’.&!_-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, max) || undefined : undefined;
const id = v => typeof v === 'string' && /^[a-z0-9_]{1,32}$/.test(v) ? v : undefined;
const whole = (v, max) => Number.isFinite(v) && v >= 1 ? Math.min(max, Math.floor(v)) : undefined;

function pickEquipped(raw) {
  const out = {};
  for (const key of ['title', 'badge', 'frame']) {
    const value = text(raw[key]);
    if (value) out[key] = value;
  }
  return out;
}

/** The fighter's look from the RPG save (game may be partial or missing). */
export function buildCarryLook(game) {
  const look = { ...getEquippedLook() };
  if (!game) return fitLook(look);
  try {
    if (VALID_CLASSES.has(game.jobClass)) look.heroClass = game.jobClass;
    const outfit = {};
    for (const slot of OUTFIT) {
      const item = id(game.equipment?.get?.(slot));
      if (item) outfit[slot] = item;
    }
    if (Object.keys(outfit).length) look.outfit = outfit;
    const combat = whole(game.skills?.combatLevel?.(), 9999), total = whole(game.skills?.totalLevel?.(), 99999);
    if (combat) look.combatLevel = combat;
    if (total) look.totalLevel = total;
    const quests = Object.values(game.quests || {}).filter(q => q?.state === 'done').length;
    const counts = {
      bosses: game.bossKills, quests, gate: game.waves?.best, slayer: game.slayer?.completed, feats: game.achievements?.size,
    };
    const badges = {};
    for (const key of Object.keys(LOOK_BADGES)) {
      const n = whole(counts[key], 99999);
      if (n) badges[key] = n;
    }
    if (Object.keys(badges).length) look.badges = badges;
  } catch { /* a half-loaded game still shows what it has */ }
  return fitLook(look);
}

/** Only known fields, safe strings and capped numbers. Null if empty. */
export function sanitiseLook(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const look = pickEquipped(raw);
  if (VALID_CLASSES.has(raw.heroClass)) look.heroClass = raw.heroClass;
  if (raw.outfit && typeof raw.outfit === 'object') {
    const outfit = {};
    for (const slot of OUTFIT) if (id(raw.outfit[slot])) outfit[slot] = raw.outfit[slot];
    if (Object.keys(outfit).length) look.outfit = outfit;
  }
  const combat = whole(raw.combatLevel, 9999), total = whole(raw.totalLevel, 99999);
  if (combat) look.combatLevel = combat;
  if (total) look.totalLevel = total;
  if (raw.badges && typeof raw.badges === 'object') {
    const badges = {};
    for (const key of Object.keys(LOOK_BADGES)) {
      const n = whole(raw.badges[key], 99999);
      if (n) badges[key] = n;
    }
    if (Object.keys(badges).length) look.badges = badges;
  }
  const fitted = fitLook(look);
  return Object.keys(fitted).length ? fitted : null;
}

// Drop the least telling parts until the look fits: armour, then the
// weapon, then the later badges, then the Arena frame.
export function fitLook(look, limit = LOOK_LIMIT) {
  const out = structuredClone(look);
  const size = () => JSON.stringify(out).length;
  const drop = [
    () => delete out.outfit?.head, () => delete out.outfit?.body, () => delete out.outfit,
    ...Object.keys(LOOK_BADGES).reverse().map(key => () => delete out.badges?.[key]), () => delete out.badges,
    () => delete out.frame, () => delete out.badge, () => delete out.title,
  ];
  for (const step of drop) {
    if (size() <= limit) break;
    step();
    if (out.outfit && !Object.keys(out.outfit).length) delete out.outfit;
  }
  if (out.badges && !Object.keys(out.badges).length) delete out.badges;
  return out;
}

/** A worn title, badge or frame as players read it: a ranked reward id
 *  ('title-gold') becomes its name; anything else is shown as it is. */
export function cosmeticName(value) {
  if (typeof value !== 'string' || !value) return '';
  return describeCosmetic(value)?.name || value;
}

/** A short line for a fighter's tooltip: title, levels and boss kills. */
export function lookLine(look) {
  if (!look) return '';
  const parts = [];
  if (look.title) parts.push(cosmeticName(look.title));
  if (look.combatLevel) parts.push('Cb ' + look.combatLevel);
  if (look.totalLevel) parts.push('Total ' + look.totalLevel);
  if (look.badges?.bosses) parts.push(look.badges.bosses + ' bosses');
  return parts.join(' · ');
}
