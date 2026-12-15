import { getItem } from '../data/items.js';
import { validQuality, qualityRank } from './loot.js';

export const INV_SIZE = 28;
// No limit to a stack (the owner's ask): every kind of item sits in one slot
// however many you hold. It used to be 999 a slot, so a late game's hauls
// (whole seams, whole schools) filled thousands of slots that every pickup,
// gather and redraw of the bag had to walk through. An item's own `maxStack`
// still caps it.
export const STACK_LIMIT = Infinity;

// An unlimited inventory: it starts with 28 slots and grows as it fills,
// always keeping a row of empty slots open.
// A slot is { id, qty } plus `q` for gear copies of a quality ('fine' ..
// 'mythic', see loot.js). Copies only stack with copies of the same quality,
// and when no quality is asked for, the plainest copies go first.
const SPARE = 4;

// The index only caches positions. Quantity and quality remain live, even
// through a reference returned by slotAt(). Replacing an id in place is
// unusual, but must invalidate positions too, including in a shared stack.
const SLOT_ID = Symbol('inventory item');
let idRevision = 0;
const itemId = {
  enumerable: true, configurable: true,
  get() { return this[SLOT_ID]; },
  set(id) {
    if (id === this[SLOT_ID]) return;
    this[SLOT_ID] = id;
    idRevision++;
  },
};
function watchId(stack) {
  if (Object.hasOwn(stack, SLOT_ID)) return true;
  const def = Object.getOwnPropertyDescriptor(stack, 'id');
  if (!def?.configurable || !def.writable || !Object.isExtensible(stack)) return Object.isFrozen(stack) && !!def && 'value' in def;
  Object.defineProperty(stack, SLOT_ID, { value: stack.id, writable: true });
  Object.defineProperty(stack, 'id', itemId);
  return true;
}

export const CATEGORY_ORDER = ['coins', 'gear', 'food', 'materials', 'other'];
const MATERIAL_TAGS = ['ore', 'bar', 'log', 'raw', 'herb', 'rune', 'ammo', 'gem', 'bait', 'seed', 'crop', 'hide', 'field_find', 'trail'];
/** Which inventory tab an item belongs to. */
export function itemCategory(id) {
  if (id === 'coins') return 'coins';
  const it = getItem(id);
  if (it.equip) return 'gear';
  if (it.heal || it.potion) return 'food';
  if ((it.tags || []).some((t) => MATERIAL_TAGS.includes(t)) || /_(ore|bar|logs)$|^raw_/.test(id)) return 'materials';
  return 'other';
}
export class Inventory {
  constructor(bus, size = INV_SIZE) {
    this.bus = bus;
    this.minSize = size;
    this.slots = new Array(size).fill(null);
    this.gearRevision = 0;
  }

  get size() { return this._slots.length; }

  // The public array still accepts direct edits, sorting and splices. Only
  // these external writes invalidate the index. Internal operations and
  // for-of scans read the underlying array without per-element proxy traps.
  get slots() { return this._publicSlots; }
  set slots(slots) {
    if (slots === this._publicSlots) return;
    this._slots = slots;
    this._byItem = null;
    const invalidate = () => {
      if (this._slots === slots) {
        this._byItem = null;
        this.gearRevision++;
      }
    };
    const iterate = slots[Symbol.iterator].bind(slots);
    this._publicSlots = new Proxy(slots, {
      get(array, key, receiver) { return key === Symbol.iterator ? iterate : Reflect.get(array, key, receiver); },
      set(array, key, value) { invalidate(); return Reflect.set(array, key, value); },
      defineProperty(array, key, def) { invalidate(); return Reflect.defineProperty(array, key, def); },
      deleteProperty(array, key) { invalidate(); return Reflect.deleteProperty(array, key); },
    });
  }

  _index() {
    if (this._byItem && this._idRevision === idRevision) return this._byItem;
    const byItem = this._byItem = new Map();
    this._idRevision = idRevision;
    this._empty = this.size;
    for (let i = 0; i < this.size; i++) {
      const s = this._slots[i];
      if (s === null && this._empty === this.size) this._empty = i;
      if (!s) continue;
      if (!watchId(s)) this._idRevision = -1;  // foreign accessor, read afresh next time
      const row = byItem.get(s.id);
      if (row) row.push(i);
      else byItem.set(s.id, [i]);
    }
    return byItem;
  }

  // Gathering can perform several casts per tick. Record the initial count
  // once per affected kind for both the cast and the enclosing tick.
  trackCounts() {
    const before = new Map();
    (this._tracking ||= []).push(before);
    return before;
  }
  endTracking() { this._tracking.pop(); }
  _beforeChange(id) {
    for (const before of this._tracking) if (!before.has(id)) before.set(id, this.count(id));
  }
  // Preserve bag order for yield ties, collection events and bonus rolls.
  counts(before) {
    const after = new Map();
    if (!before || !this._tracking?.includes(before)) {
      // A caller with a full pre-action snapshot expects the entire bag.
      for (const s of this._slots) if (s) after.set(s.id, (after.get(s.id) || 0) + s.qty);
      return after;
    }
    const byItem = this._index(), ids = [];
    for (const id of before.keys()) if (byItem.has(id)) ids.push(id);
    ids.sort((a, b) => byItem.get(a)[0] - byItem.get(b)[0]);
    for (const id of ids) after.set(id, this.count(id));
    return after;
  }

  // The optional second listener argument tells Discovery which items may be
  // new. An empty list means removal only, no hint means read the whole bag.
  _changed(added, removed, amountSlot) {
    const id = added || removed;
    if (!id || getItem(id).equip) this.gearRevision++;
    this._pad();
    const h = this._held;
    if (h) {
      h.dirty = true;
      // A load or a rolled-back addition needs the final contents at release.
      if (added === undefined || (removed && h.added?.has(removed))) h.added = undefined;
      else if (added) h.added?.add(added);
    } else if (added === undefined) this.bus?.emit('inventory');
    else {
      // Only an existing material stack can take the short UI path. Arrows,
      // runes, food and equipment can change gear or combat recommendations.
      const material = amountSlot != null && itemCategory(id) === 'materials' &&
        !getItem(id).tags?.some(tag => tag === 'ammo' || tag === 'rune');
      this.bus?.emit('inventory', material ? amountSlot : undefined, added ? [added] : []);
    }
  }

  /** An instant batch (thousands of makes in one tick) holds the 'inventory'
   *  event: every listener (the bag grid, the quick-use slot, discovery) would
   *  otherwise rescan the whole pack once per item. release() tells it once.
   *  Returns whether this call took the hold (nested holds leave it to the outer). */
  hold() { if (this._held) return false; this._held = { dirty: false, added: new Set() }; return true; }
  release() {
    const h = this._held;
    this._held = null;
    if (h?.dirty) this.bus?.emit('inventory', undefined, h.added);
  }

  /** Watch what changes (skillunlocks.js, around each make in a batch): a map of
   *  id -> { n: net change, at: the item's first slot before it was taken }.
   *  The same answer as counting the bag before and after, without the scans. */
  journal() { return (this._log = new Map()); }
  endJournal() { const j = this._log; this._log = null; return j; }
  _note(id, n, at) {
    const e = this._log.get(id);
    if (e) { e.n += n; if (at < e.at) e.at = at; } else this._log.set(id, { n, at });
  }

  /** Keep at least `minSize` slots and a spare row of empty slots at the end. */
  _pad() {
    const slots = this._slots;
    let free = 0;
    for (let i = slots.length - 1; i >= 0 && slots[i] === null; i--) free++;
    while (free < SPARE) { slots.push(null); free++; }
    while (slots.length < this.minSize) slots.push(null);
    // Trim surplus trailing empties (down to the spare row) after big removals.
    while (slots.length > this.minSize && free > SPARE && slots[slots.length - 1] === null) { slots.pop(); free--; }
  }

  /** Per-slot stack cap for an item. */
  maxStackOf(id) { return getItem(id).maxStack ?? STACK_LIMIT; }

  firstEmpty() {
    this._index();
    while (this._empty < this.size && this._slots[this._empty] !== null) this._empty++;
    return this._empty < this.size ? this._empty : -1;
  }

  /** Positions of a small group of item kinds, in the player's slot order. */
  indicesFor(ids) {
    const byItem = this._index(), out = [];
    for (const id of ids) {
      const row = byItem.get(id);
      if (row) for (const i of row) out.push(i);
    }
    return out.sort((a, b) => a - b);
  }

  freeSlots() { return Infinity; }   // it always has room

  isFull() { return false; }

  count(id) {
    const positions = this._index().get(id);
    if (!positions) return 0;
    if (positions.length === 1) return this._slots[positions[0]].qty;
    let n = 0;
    for (const i of positions) n += this._slots[i].qty;
    return n;
  }

  has(id, qty = 1) { return this.count(id) >= qty; }

  /** How many copies of `id` of one quality (`q`, null for plain) the pack holds:
   *  summed by slot, so a stack of millions costs no more than a stack of one. */
  countQ(id, q) {
    const positions = this._index().get(id);
    if (!positions) return 0;
    let n = 0;
    for (const i of positions) {
      const s = this._slots[i];
      if ((s.q || null) === q) n += s.qty;
    }
    return n;
  }

  /** How many of `id` could be added right now: always all of it. */
  canAdd(id, qty) { return qty; }

  /** Add up to `qty` (copies of quality `q`, null for plain); tops up partial
   *  stacks first, then fills empty slots. Returns amount added. */
  add(id, qty = 1, q = null) {
    const max = this.maxStackOf(id);
    q = validQuality(q);
    if (this._tracking?.length) this._beforeChange(id);
    const byItem = this._index();
    let positions = byItem.get(id);
    let remaining = qty;
    let amountSlot;
    if (positions) for (const i of positions) {
      if (remaining <= 0) break;
      const s = this._slots[i];
      if ((s.q || null) === q && s.qty < max) {
        const put = Math.min(max - s.qty, remaining);
        if (put === qty) amountSlot = i;
        s.qty += put; remaining -= put;
      }
    }
    while (remaining > 0) {
      const empty = this.firstEmpty(), i = empty < 0 ? this.size : empty;
      const put = Math.min(max, remaining);
      const s = q ? { id, qty: put, q } : { id, qty: put };
      watchId(s);
      this._slots[i] = s;
      this._empty = i + 1;
      if (!positions) byItem.set(id, positions = [i]);
      else if (positions[positions.length - 1] < i) positions.push(i);
      else positions.splice(positions.findIndex(at => at > i), 0, i);
      remaining -= put;
    }
    const added = qty - remaining;
    if (this._log && added > 0) this._note(id, added, Infinity);
    if (added > 0) this._changed(id, null, amountSlot);
    return added;
  }

  /** Remove up to `qty` of `id` across slots; returns amount removed. With
   *  `q` (null for plain) only copies of that quality go; without it the
   *  plainest go first. */
  remove(id, qty = 1, q) {
    return this.take(id, qty, q).reduce((n, p) => n + p.n, 0);
  }

  /** Remove like remove(), saying which copies went: [{ q, n }], plainest first. */
  take(id, qty = 1, q) {
    const byItem = this._index(), positions = byItem.get(id);
    if (!positions) return [];
    if (this._tracking?.length) this._beforeChange(id);
    const first = positions[0];   // the journal orders items by first slot, regardless of quality
    const slots = this._slots;
    let order = positions;
    if (q !== undefined) {
      const quality = validQuality(q);
      order = positions.filter(i => (slots[i].q || null) === quality);
    } else if (positions.length > 1) {
      order = positions.slice().sort((a, b) => qualityRank(slots[a].q) - qualityRank(slots[b].q) || a - b);
    }
    const out = [];
    let toRemove = qty, emptied = false;
    for (const i of order) {
      if (toRemove <= 0) break;
      const s = slots[i];
      const take = Math.min(s.qty, toRemove);
      s.qty -= take;
      toRemove -= take;
      const last = out[out.length - 1], sq = s.q || null;
      if (last && last.q === sq) last.n += take; else out.push({ q: sq, n: take });
      if (s.qty <= 0) {
        slots[i] = null;
        this._empty = Math.min(this._empty, i);
        emptied = true;
      }
    }
    if (emptied) {
      const left = positions.filter(i => slots[i]);
      if (left.length) byItem.set(id, left);
      else byItem.delete(id);
    }
    if (this._log && toRemove < qty) this._note(id, toRemove - qty, first);
    if (toRemove < qty) this._changed(null, id, slots[order[0]] ? order[0] : undefined);
    return out;
  }

  /** The quality of every copy of `id` in the pack, plainest first: [null, null, 'fine', 'epic']. */
  qualities(id) {
    const out = [];
    for (const i of this._index().get(id) || []) {
      const s = this._slots[i];
      for (let k = 0; k < s.qty; k++) out.push(s.q || null);
    }
    return out.sort((a, b) => qualityRank(a) - qualityRank(b));
  }

  removeAt(index, qty = 1) {
    const s = this._slots[index];
    if (!s) return 0;
    if (this._tracking?.length) this._beforeChange(s.id);
    const take = Math.min(s.qty, qty);
    s.qty -= take;
    if (s.qty <= 0) {
      const byItem = this._index(), positions = byItem.get(s.id);
      if (positions.length === 1) byItem.delete(s.id);
      else positions.splice(positions.indexOf(Number(index)), 1);
      this._slots[index] = null;
      this._empty = Math.min(this._empty, index);
    }
    this._changed(null, s.id, s.qty > 0 ? index : undefined);
    return take;
  }

  slotAt(index) { return this._slots[index]; }

  /** Tidy up: merge split stacks and order by category (coins, gear, food,
   *  materials, other), then by name. */
  sort() {
    // (Copies of each quality stay apart, the best first.)
    const totals = new Map();
    for (const s of this.slots) if (s) { const k = `${s.id}|${s.q || ''}`; totals.set(k, (totals.get(k) || 0) + s.qty); }
    const keys = [...totals.keys()].map((k) => { const [id, q] = k.split('|'); return { k, id, q: q || null }; }).sort((a, b) => {
      const ca = CATEGORY_ORDER.indexOf(itemCategory(a.id)), cb = CATEGORY_ORDER.indexOf(itemCategory(b.id));
      return ca - cb || getItem(a.id).name.localeCompare(getItem(b.id).name) || qualityRank(b.q) - qualityRank(a.q);
    });
    const out = [];
    for (const { k, id, q } of keys) {
      let left = totals.get(k);
      const max = this.maxStackOf(id);
      while (left > 0) { const put = Math.min(max, left); out.push(q ? { id, qty: put, q } : { id, qty: put }); left -= put; }
    }
    this.slots = out;
    this._changed();
  }

  swap(i, j) {
    [this._slots[i], this._slots[j]] = [this._slots[j], this._slots[i]];
    this._byItem = null;
    this._changed();
  }

  clear() {
    this.slots = new Array(this.minSize).fill(null);
    this._changed();
  }

  serialize() {
    return this._slots.map((s) => (s ? (s.q ? { id: s.id, qty: s.qty, q: s.q } : { id: s.id, qty: s.qty }) : null));
  }

  load(data) {
    if (!Array.isArray(data)) return;
    const slots = new Array(data.length).fill(null);
    // A save from the days of 999 a slot has an item split over several slots:
    // they join its first one, copies of each quality apart, and the slots they
    // leave go (the player's own gaps stay), so an old bag loads as short as one
    // stack a kind makes it, not as long as it was with holes all through it.
    const first = new Map(), joined = new Set();
    for (let i = 0; i < data.length; i++) {
      const s = data[i];
      if (!s || !s.id || !getItemSafe(s.id)) continue;
      const q = validQuality(s.q);   // a copy's quality came later: optional
      const k = `${s.id}|${q || ''}`, at = first.get(k);
      if (at !== undefined && slots[at].qty + s.qty <= this.maxStackOf(s.id)) { slots[at].qty += s.qty; joined.add(i); continue; }
      first.set(k, i);
      slots[i] = q ? { id: s.id, qty: s.qty, q } : { id: s.id, qty: s.qty };
    }
    this.slots = joined.size ? slots.filter((_, i) => !joined.has(i)) : slots;
    while (this._slots.length < this.minSize) this._slots.push(null);
    this._changed();
  }
}

function getItemSafe(id) {
  try { return getItem(id); } catch { return null; }
}
