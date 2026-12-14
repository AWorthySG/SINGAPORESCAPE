import { NPC } from './npc.js';

const CELL = 16;
const WATCH = Symbol('NPC index state');
const FIELDS = ['x', 'y', 'alive', 'target', 'ally', 'temporary'];
// Use the same descriptors for every NPC. Coordinates and flags stay own,
// enumerable fields, so the game and its stand-ins can still copy an NPC.
const descriptors = Object.fromEntries(FIELDS.map((field) => [field, {
  configurable: true, enumerable: true,
  get() { return this[WATCH][field]; },
  set(value) {
    const state = this[WATCH];
    const before = state[field];
    if (before === value) return;
    state[field] = value;
    const record = state.record;
    if (record) record.index.changed(record, field, before);
  },
}]));

function observe(npc, record) {
  let state = npc[WATCH];
  if (!state) {
    if (!(npc instanceof NPC) || !Object.isExtensible(npc)
      || FIELDS.some((field) => {
        const def = Object.getOwnPropertyDescriptor(npc, field);
        return !def?.configurable || !def.writable;
      })) return false;
    state = { x: npc.x, y: npc.y, alive: npc.alive, target: npc.target, ally: npc.ally, temporary: npc.temporary, record: null };
    Object.defineProperty(npc, WATCH, { value: state });
    Object.defineProperties(npc, descriptors);
  }
  if (state.record && state.record.index !== record.index) return false;
  state.record = record;
  return true;
}

const cell = (x, y) => `${x},${y}`;
const cellInBox = (x, y, box) => x >= box.x0 && x <= box.x1 && y >= box.y0 && y <= box.y1;
// The index observes one coordinate at a time. A move across an edge only
// changes membership if the other coordinate is within that edge's span.
function crossed(box, npc, field, before) {
  if (!box || (Math.abs(before - box[field]) <= box.radius) === (Math.abs(npc[field] - box[field]) <= box.radius)) return false;
  const other = field === 'x' ? 'y' : 'x';
  return Math.abs(npc[other] - box[other]) <= box.radius;
}
const setMembership = (set, npc, member) => { if (member) set.add(npc); else set.delete(npc); };
const arraySlot = (key, length) => typeof key === 'string' && String(Number(key)) === key
  && Number.isInteger(Number(key)) && Number(key) >= 0 && Number(key) < length;

/** Coarse position buckets and the small groups that can matter anywhere. */
export class NpcIndex {
  constructor(npcs) {
    this.records = new Map();
    this.cells = new Map();
    this.allies = new Set();
    this.attackers = new Set();
    this.deadTemps = new Set();
    this.liveAdds = new Set();
    this.foreign = [];
    this.revision = 0;
    this.nearRevision = 0;
    this.interactionRevision = 0;
    this.setRoster(npcs);
  }

  setRoster(npcs) {
    if (npcs === this.roster) return;
    this.raw = npcs;
    this.rebuild = true;
    // Retain the usual array API. Append-only pushes are indexed from the
    // tail. Replacement, splice, reordering and deletion invalidate once.
    const disturbing = (slots, key, value) => {
      if (slots === this.raw && (key === 'length' ? value < this.length : arraySlot(key, this.length))) this.rebuild = true;
    };
    this.roster = new Proxy(npcs, {
      set(slots, key, value) { disturbing(slots, key, value); return Reflect.set(slots, key, value); },
      deleteProperty(slots, key) { disturbing(slots, key); return Reflect.deleteProperty(slots, key); },
      defineProperty(slots, key, def) { disturbing(slots, key, def.value); return Reflect.defineProperty(slots, key, def); },
    });
  }

  sync() {
    const npcs = this.raw, len = npcs.length;
    if (this.rebuild || len !== this.length) this.frameBox = this.tickBox = this.actionBox = this.viewBox = null;
    if (this.rebuild || len < this.length) {
      for (const [npc, record] of this.records) {
        if (npc[WATCH]?.record === record) npc[WATCH].record = null;
      }
      this.records.clear(); this.cells.clear(); this.allies.clear(); this.attackers.clear(); this.deadTemps.clear();
      this.liveAdds.clear();
      this.foreign.length = 0;
      this.duplicates = false;
      this.length = 0;
      this.rebuild = false;
      this.revision++;
      this.nearRevision++;
    }
    if (len > this.length) {
      for (let order = this.length; order < len; order++) {
        const npc = npcs[order];
        if (!npc) continue;
        // A repeated reference has multiple positions in the roster's order.
        // Keep the old scan for that unusual roster so each occurrence counts.
        if (this.records.has(npc)) { this.duplicates = true; continue; }
        const record = { index: this, npc, order, cell: null, cx: NaN, cy: NaN };
        this.records.set(npc, record);
        if (!observe(npc, record)) { this.foreign.push(record); continue; }
        this.move(record);
        if (npc.ally) this.allies.add(record);
        if (npc.alive && npc.target) this.attackers.add(npc);
        if (npc.temporary && !npc.alive) this.deadTemps.add(npc);
        if (npc.temporary && npc.alive && !npc.ally) this.liveAdds.add(npc);
      }
      this.length = len;
      this.revision++;
      this.nearRevision++;
    }
    return this;
  }

  move(record) {
    const cx = Math.floor(record.npc.x / CELL), cy = Math.floor(record.npc.y / CELL);
    if (cx === record.cx && cy === record.cy) return;
    const next = Number.isFinite(cx) && Number.isFinite(cy) ? cell(cx, cy) : null, last = record.cell;
    if (last !== null) {
      const old = this.cells.get(last);
      old.delete(record);
      if (!old.size) this.cells.delete(last);
    }
    if (next !== null) {
      let bucket = this.cells.get(next);
      if (!bucket) {
        bucket = new Set();
        bucket.left = cx * CELL;
        bucket.top = cy * CELL;
        this.cells.set(next, bucket);
      }
      bucket.add(record);
    }
    const box = this.candidateBox;
    if (box && cellInBox(record.cx, record.cy, box) !== cellInBox(cx, cy, box)) this.revision++;
    const view = this.viewBox;
    if (view && cellInBox(record.cx, record.cy, view) !== cellInBox(cx, cy, view)) this.viewBox = null;
    record.cx = cx;
    record.cy = cy;
    record.cell = next;
  }

  changed(record, field, before) {
    const npc = record.npc;
    if (field === 'x' || field === 'y') {
      if (crossed(this.nearBox, npc, field, before)) this.nearRevision++;
      if (crossed(this.frameBox, npc, field, before)) this.frameBox = null;
      if (crossed(this.tickBox, npc, field, before)) this.tickBox = null;
      if (crossed(this.actionBox, npc, field, before)) this.actionBox = null;
      this.move(record);
    } else if (field === 'ally') {
      setMembership(this.allies, record, npc.ally);
      this.frameBox = this.tickBox = null;
      this.revision++;
    } else {
      if (field === 'alive' || field === 'target') setMembership(this.attackers, npc, npc.alive && npc.target);
      if (field === 'alive' || field === 'temporary') setMembership(this.deadTemps, npc, npc.temporary && !npc.alive);
    }
    // A step across the action boundary has already cleared this box.
    // Other changes outside it need not refresh a stationary prompt.
    const action = this.actionBox;
    if (!action || (Math.abs(npc.x - action.x) <= action.radius && Math.abs(npc.y - action.y) <= action.radius))
      this.interactionRevision++;
    if (field === 'alive' || field === 'temporary' || field === 'ally')
      setMembership(this.liveAdds, npc, npc.temporary && npc.alive && !npc.ally);
  }

  /** The buckets touching a box, and allies anywhere, in roster order.
   *  A caller checks live coordinates to get an exact distance or tile. */
  around(x, y, radius, remember = true) {
    const x0 = Math.floor((x - radius) / CELL), x1 = Math.floor((x + radius) / CELL);
    const y0 = Math.floor((y - radius) / CELL), y1 = Math.floor((y + radius) / CELL);
    const box = { x0, y0, x1, y1 };
    if (remember) this.candidateBox = box;
    if (this.duplicates) return this.raw.filter((npc) => npc && (npc.ally
      || cellInBox(Math.floor(npc.x / CELL), Math.floor(npc.y / CELL), box)));
    // Stand-in records without observable fields are checked live. They are
    // uncommon and do not require reading the indexed roster again.
    const found = [...this.foreign, ...this.allies];
    if (Number.isFinite(x) && Number.isFinite(y)) {
      for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
        const bucket = this.cells.get(cell(cx, cy));
        if (bucket) for (const record of bucket) if (!record.npc.ally) found.push(record);
      }
    }
    found.sort((a, b) => a.order - b.order);
    return found.map((record) => record.npc);
  }

  /** Coarse camera rectangle in tile coordinates. A step between two cells
   *  inside the rectangle doesn't change the roster order or membership.
   *  Keep this separate from the simulation's player-centred candidateBox. */
  viewport(left, top, right, bottom, px, py, radius) {
    const x0 = Math.floor(Math.max(left, px - radius) / CELL);
    const y0 = Math.floor(Math.max(top, py - radius) / CELL);
    const x1 = Math.floor(Math.min(right, px + radius) / CELL);
    const y1 = Math.floor(Math.min(bottom, py + radius) / CELL);
    let box = this.viewBox;
    if (!box || box.x0 !== x0 || box.x1 !== x1 || box.y0 !== y0 || box.y1 !== y1) {
      const rows = [];
      for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
        const bucket = this.cells.get(cell(cx, cy));
        if (bucket) for (const record of bucket) rows.push(record);
      }
      rows.sort((a, b) => a.order - b.order);
      box = this.viewBox = { x0, y0, x1, y1, list: rows.map(record => record.npc) };
    }
    // Usually every candidate is near the player. Wide or displaced cameras
    // can touch the edge of the original render radius, even within a cell.
    if (x0 * CELL >= px - radius && (x1 + 1) * CELL <= px + radius
      && y0 * CELL >= py - radius && (y1 + 1) * CELL <= py + radius) return box.list;
    const near = box.near ||= [];
    near.length = 0;
    for (const n of box.list) if (Math.abs(n.x - px) <= radius && Math.abs(n.y - py) <= radius) near.push(n);
    return near;
  }

  /** Auto Battle uses straight-line distance for hunts and a square tile
   *  radius for bosses. Ties always go to the earlier spawn, even if it
   *  walked into a different bucket. Eligibility is evaluated live. */
  nearest(x, y, eligible, squareRadius = null) {
    const distance = squareRadius == null ? (dx, dy) => dx * dx + dy * dy : Math.max;
    let best = null, limit = squareRadius ?? Infinity, order = Infinity;
    const consider = (npc, position) => {
      const d = distance(Math.abs(npc.x - x), Math.abs(npc.y - y));
      if (!(d <= limit) || (d === limit && position >= order) || !eligible(npc)) return;
      best = npc;
      limit = d;
      order = position;
    };
    if (this.duplicates) {
      this.raw.forEach((n, i) => { if (n) consider(n, i); });
      return best;
    }
    for (const record of this.foreign) consider(record.npc, record.order);
    // Start close to set a useful bound. On longer trips skip every occupied
    // bucket whose nearest edge is already further than our best target.
    const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const bucket = this.cells.get(cell(cx + i, cy + j));
      if (bucket) for (const record of bucket) consider(record.npc, record.order);
    }
    if (limit < distance(CELL, 0)) return best;
    for (const bucket of this.cells.values()) {
      const { left, top } = bucket;
      if (Math.abs(left - cx * CELL) <= CELL && Math.abs(top - cy * CELL) <= CELL) continue;
      const dx = Math.max(0, left - x, x - left - CELL);
      const dy = Math.max(0, top - y, y - top - CELL);
      if (distance(dx, dy) > limit) continue;
      for (const record of bucket) consider(record.npc, record.order);
    }
    return best;
  }

  /** Only crossing the cached exact radius can change that list's membership. */
  watchNearby(x, y, radius) { this.nearBox = { x, y, radius }; }

  /** Keep the exact update square in roster order, including distant allies.
   *  No movement, timer or combat state is cached, just the list of bodies. */
  frameNpcs(x, y, radius, candidates, slot = 'frameBox') {
    const box = this[slot];
    if (box && box.x === x && box.y === y && box.radius === radius) return box.list;
    const list = candidates.filter(n => n.ally || (Math.abs(n.x - x) <= radius && Math.abs(n.y - y) <= radius));
    if (!this.duplicates && !this.foreign.length) this[slot] = { x, y, radius, list };
    return list;
  }

  /** Interact and Attack share a small neighbourhood. Include a little room
   *  for walking between tiles. Each action still scores current coordinates. */
  actionNpcs(x, y, reach) {
    const box = this.actionBox;
    if (box && Math.abs(x - box.x) + reach <= box.radius && Math.abs(y - box.y) + reach <= box.radius) return box.list;
    const radius = Math.max(10, reach) + 2;
    const list = this.around(x, y, radius, false)
      .filter(n => Math.abs(n.x - x) <= radius && Math.abs(n.y - y) <= radius);
    if (!this.duplicates && !this.foreign.length) this.actionBox = { x, y, radius, list };
    return list;
  }

  attackerCount(player, permanentOnly = false) {
    const attacking = (npc) => npc?.alive && npc.target === player && (!permanentOnly || !npc.temporary);
    let count = 0;
    if (this.duplicates) { for (const npc of this.raw) if (attacking(npc)) count++; }
    else {
      for (const npc of this.attackers) if (attacking(npc)) count++;
      for (const { npc } of this.foreign) if (attacking(npc)) count++;
    }
    return count;
  }

  hasDeadTemporaries() {
    return this.deadTemps.size > 0 || this.foreign.some(({ npc }) => npc.temporary && !npc.alive);
  }

  liveAddCount() {
    if (this.duplicates) return this.raw.filter(n => n?.temporary && n.alive && !n.ally).length;
    let count = this.liveAdds.size;
    for (const { npc } of this.foreign) if (npc.temporary && npc.alive && !npc.ally) count++;
    return count;
  }

  removeDeadTemporaries() {
    if (!this.hasDeadTemporaries()) return;
    if (!this.foreign.length) return this.remove(this.deadTemps);
    const gone = new Set(this.deadTemps);
    for (const { npc } of this.foreign) if (npc.temporary && !npc.alive) gone.add(npc);
    this.remove(gone);
  }

  /** Summons are appended. Compact just the changed suffix in roster order,
   *  keeping the world's existing buckets, observers and tie order intact. */
  remove(gone) {
    if (!gone.size) return;
    if (this.duplicates || this.foreign.length) {
      this.setRoster(this.raw.filter(n => !gone.has(n)));
      return;
    }
    const list = this.raw;
    let write = list.length;
    for (const n of gone) {
      const record = this.records.get(n);
      if (record && record.order < write) write = record.order;
    }
    if (write === list.length) return;
    for (let read = write; read < list.length; read++) {
      const n = list[read];
      const record = this.records.get(n);
      if (!gone.has(n)) {
        if (record) record.order = write;
        list[write++] = n;
        continue;
      }
      const bucket = this.cells.get(record.cell);
      if (bucket) {
        bucket.delete(record);
        if (!bucket.size) this.cells.delete(record.cell);
      }
      this.allies.delete(record);
      this.attackers.delete(n);
      this.liveAdds.delete(n);
      this.deadTemps.delete(n);
      this.records.delete(n);
      n[WATCH].record = null;
    }
    list.length = this.length = write;
    this.frameBox = this.tickBox = this.actionBox = this.viewBox = null;
    this.revision++;
    this.nearRevision++;
  }

  alliedNpcs() {
    if (this.duplicates) return this.raw.filter((npc) => npc?.ally);
    const list = [...this.allies];
    for (const record of this.foreign) if (record.npc.ally) list.push(record);
    list.sort((a, b) => a.order - b.order);
    return list.map((record) => record.npc);
  }
}
