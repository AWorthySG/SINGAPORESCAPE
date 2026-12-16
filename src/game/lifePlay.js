// Only completed rounds enter a save. No activity objects, clocks or listeners
// survive a session. All durations follow the same clock as ordinary training.
import { SKILLS } from '../data/skills.js';
import { ITEMS } from '../data/items.js';
import { NEW_FISH } from '../data/freshCatches.js';
import { DAY_CYCLE_MS } from '../config.js';

export const LIFE_IDS = new Set(SKILLS.filter(s => s.group !== 'combat' && !s.hidden).map(s => s.id));
export const GRADES = ['Ordinary', 'Fine', 'Excellent', 'Exceptional', 'Masterpiece'];
export const PREMIUM = [0, 10, 25, 50, 50];
export const MODES = ['auto', 'assisted', 'active'];
export const ROUND_MS = 60000;
const clamp = (n, cap = 1e9) => Number.isFinite(n) ? Math.min(cap, Math.max(0, Math.floor(n))) : 0;
const label = s => typeof s === 'string' ? s.slice(0, 64) : '';
const item = id => typeof id === 'string' && Object.hasOwn(ITEMS, id);
const gradeFor = score => score >= 98 ? 4 : score >= 85 ? 3 : score >= 65 ? 2 : score >= 40 ? 1 : 0;

// Percentage points above normal training. Use the same curve for the
// round, the displayed maximum and the cap on a saved bonus.
export function activityXpPercent(mode, score) {
  if (!score || mode === 'auto') return 0;
  return (mode === 'active' ? 50 : 0) + Math.round(score / 2);
}

// Bound custom albums. Never restore object prototypes from an imported save.
function clean(value, depth = 0, budget = { left: 420 }) {
  if (depth > 5 || --budget.left < 0) return null;
  if (typeof value === 'string') return value.slice(0, 96);
  if (typeof value === 'boolean' || Number.isFinite(value)) return value;
  if (!value || typeof value !== 'object') return null;
  if (Array.isArray(value)) return value.slice(0, 40).map(x => clean(x, depth + 1, budget));
  const out = {};
  for (const k of Object.keys(value).slice(0, 48)) {
    if (budget.left < 1) break;
    if (k.length <= 64 && !Object.hasOwn(Object.prototype, k) && k !== 'prototype') out[k] = clean(value[k], depth + 1, budget);
  }
  return out;
}
const fishSizes = new Map(NEW_FISH.map(f => [f.id, f.size]));
export function measurements(id, sample) {
  // Stylised game sizes in cm and grams. Keep the record roll separate from
  // the loot RNG so opening an album cannot influence the next cast.
  const [min, max, factor] = fishSizes.get(id) || (/marlin|tuna|shark|arapaima|sailfish/.test(id) ? [66, 225, .013]
    : /squid|prawn|shrimp|sardine|anchovy|ikan_bilis|guppy|minnow/.test(id) ? [6, 34, .009]
    : /grouper|barramundi|seabass|snakehead|catfish|kingfish|carp|stingray/.test(id) ? [27, 117, .016]
    : [12, 65, .014]);
  const cm = Math.round((min + (max - min) * sample ** 2) * 10) / 10;
  return { cm, grams: Math.max(1, Math.round(factor * cm ** 3)), trophy: sample >= .95 };
}

export class LifePlay {
  constructor(game) {
    this.game = game;
    this.load();
    game.bus?.on('skill-yield', ({ skill, id, qty }) => this.product(skill, id, qty));
    game.bus?.on('xp', ({ skill }) => {
      const s = this.entries[skill], now = game.playMs;
      if (s?.mode === 'assisted' && now >= s.until && now >= s.next) {
        s.offer = now + 20000;
        s.next = now + ROUND_MS;
      }
    });
  }
  load(raw = {}) {
    this.entries = Object.create(null);
    this.stamps = Object.create(null);
    this.album = Object.create(null);
    this.showcase = label(raw?.showcase);
    this.festivals = clean(raw?.festivals) || {};
    this.relayId = clamp(raw?.relayId, 0xffffff);
    const now = this.game.playMs || 0;
    for (const skill of LIFE_IDS) {
      const s = raw?.entries?.[skill];
      if (!s || typeof s !== 'object') continue;
      const mode = MODES.includes(s.mode) ? s.mode : 'auto';
      const until = mode === 'auto' ? 0 : clamp(s.until, now + ROUND_MS);
      this.entries[skill] = {
        mode, until, offer: 0, next: until, pct: clamp(s.pct, activityXpPercent(mode, 100)),
        rounds: clamp(s.rounds), best: clamp(s.best, 100), last: clamp(s.last, 100),
        pending: until > now ? clamp(s.pending, 4) : 0, data: clean(s.data) || {},
        record: label(s.record), masterpiece: label(s.masterpiece), grade: clamp(s.grade, 4),
      };
    }
    for (const id of Object.keys(raw?.stamps || {}).slice(0, 128)) {
      if (!item(id)) continue;
      const counts = GRADES.map((_, i) => i ? clamp(raw.stamps[id]?.[i], 999) : 0);
      if (counts.some(Boolean)) this.stamps[id] = counts;
    }
    for (const id of Object.keys(raw?.album || {}).slice(0, 128)) {
      const f = raw.album[id];
      if (!item(id) || !f?.count || !clamp(f.grams)) continue;
      this.album[id] = { count: clamp(f.count), grams: clamp(f.grams), cm: clamp(f.cm * 10, 5000) / 10,
        trophy: !!f.trophy, zone: label(f.zone), day: clamp(f.day), released: !!f.released };
    }
  }
  serialize() {
    return { entries: this.entries, stamps: this.stamps, album: this.album,
      showcase: this.showcase, festivals: this.festivals, relayId: this.relayId };
  }
  mode(skill) { return this.entries[skill]?.mode || 'auto'; }
  setMode(skill, mode) {
    if (!LIFE_IDS.has(skill) || !MODES.includes(mode) || mode === this.mode(skill)) return;
    const s = this.entries[skill] ||= { rounds: 0, best: 0, data: {}, grade: 0 };
    Object.assign(s, { mode, offer: 0, next: 0, until: 0, pct: 0, pending: 0 });
  }
  remember(skill, patch) {
    const s = this.entries[skill];
    if (s) s.data = clean({ ...s.data, ...patch });
  }
  bonus(skill) {
    const s = this.entries[skill];
    return s && s.until > this.game.playMs ? s.pct : 0;
  }
  finish(skill, mode, value, record) {
    const s = this.entries[skill];
    if (!s || s.mode !== mode || mode === 'auto') return null;
    const score = clamp(Math.round(value * 100), 100);
    const pct = activityXpPercent(mode, score);
    const grade = gradeFor(score);
    s.rounds++;
    s.last = score;
    if (score > s.best) { s.best = score; s.record = label(record); }
    s.grade = Math.max(s.grade, grade);
    if (grade === 4) s.masterpiece = label(record) || 'Perfect round';
    s.offer = 0;
    s.next = this.game.playMs + ROUND_MS;
    // Replays never stack multipliers or replace a stronger bonus with a weaker one.
    const applied = pct > 0 && pct >= this.bonus(skill);
    if (applied) Object.assign(s, { until: s.next, pct, pending: grade });
    return { score, grade, pct, applied };
  }
  product(skill, id, qty) {
    const s = this.entries[skill];
    if (!s?.pending || s.until <= this.game.playMs || !item(id) || !clamp(qty) || id === 'coins'
      || ITEMS[id].equip || ITEMS[id].tool || id.startsWith('burnt')) return;
    if (!this.stamps[id] && Object.keys(this.stamps).length >= 128) return;
    const counts = this.stamps[id] ||= [0, 0, 0, 0, 0];
    // One certificate per round on the next real unit of produce. No extra
    // inventory slots, bank mutations, duplicate yield or changes to gear quality.
    counts[s.pending] = Math.min(999, counts[s.pending] + 1);
    this.game.msg?.(GRADES[s.pending] + ' · ' + ITEMS[id].name + ' earns a sale premium.', 'game');
    s.pending = 0;
  }
  premium(id, qty, price, consume = false) {
    const counts = this.stamps[id];
    if (!counts || price <= 0) return 0;
    let coins = 0;
    for (let i = 4; i > 0 && qty > 0; i--) {
      const n = Math.min(qty, counts[i]);
      coins += n * Math.ceil(price * PREMIUM[i] / 100);
      qty -= n;
      if (consume) counts[i] -= n;
    }
    if (consume && !counts.some(Boolean)) delete this.stamps[id];
    return coins;
  }
  catchFish(id, obj, qty = 1, released = false, trophy = false) {
    if (!item(id) || !obj || !qty) return;
    let f = this.album[id];
    if (!f && Object.keys(this.album).length >= 128) return;
    for (let i = 0; i < Math.min(3, qty); i++) {
      const count = (f?.count || 0) + 1;
      let seed = (Math.imul(count, 0x45d9f3b) ^ this.game.playMs ^ obj.x ^ obj.y << 12) >>> 0;
      seed = Math.imul(seed ^ seed >>> 16, 0x45d9f3b);
      const roll = ((seed ^ seed >>> 16) >>> 0) / 4294967296;
      const size = measurements(id, trophy ? .95 + roll * .05 : roll);
      if (!f || size.grams > f.grams) {
        f = this.album[id] = { ...size, zone: label(obj.def?.name || this.game.world?.zoneAt?.(obj.x, obj.y)?.name || 'Singapore'),
          day: Math.floor(this.game.playMs / DAY_CYCLE_MS) + 1, released };
      }
      f.count = count;
    }
  }
}
