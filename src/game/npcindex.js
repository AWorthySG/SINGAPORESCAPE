import { NPC } from './npc.js';

const CELL = 16;
const FIELDS = ['x', 'y', 'alive', 'target', 'ally', 'temporary'];

// An NPC reports changes to these fields through accessors on its prototype
// (npc.js), so watching one is just pointing it at its record: the object
// keeps its shape. Anything else, including an NPC with an own field that
// hides an accessor, is a stand-in that the index reads live.
function observe(npc, record) {
  if (!(npc instanceof NPC) || !Object.isExtensible(npc)
    || FIELDS.some((field) => Object.hasOwn(npc, field))) return false;
  const watching = npc._indexRecord;
  if (watching && watching.index !== record.index) return false;
  npc._indexRecord = record;
  return true;
}

// Normal map cells use an integer key. Allow off-map and unbounded
// coordinates in previews without aliasing a different row.
const cell = (x, y) => x >= 0 && x < 65536 && Math.abs(y) < 32768 ? y * 65536 + x : `${x},${y}`;
const cellInBox = (x, y, box) => x >= box.x0 && x <= box.x1 && y >= box.y0 && y <= box.y1;
// The index observes one coordinate at a time. A move across an edge only
// changes membership if the other coordinate is within that edge's span.
function crossed(box, npc, field, before) {
  if (!box || (Math.abs(before - box[field]) <= box.radius) === (Math.abs(npc[field] - box[field]) <= box.radius)) return false;
  const other = field === 'x' ? 'y' : 'x';
  return Math.abs(npc[other] - box[other]) <= box.radius;
}
const setMembership = (set, npc, member) => { if (member) set.add(npc); else set.delete(npc); };
const EMPTY = Object.freeze([]);
function addKind(groups, key, npc) {
  const list = groups.get(key);
  if (list) list.push(npc);
  else groups.set(key, [npc]);
}
function dropKind(groups, key, npc) {
  const list = groups.get(key);
  if (!list) return;
  const i = list.indexOf(npc);
  if (i >= 0) list.splice(i, 1);
  if (!list.length) groups.delete(key);
}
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
    this._orders = new Int32Array(1024);   // around()'s reusable list of positions
    this.revision = 0;
    this.rosterRevision = 0;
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

  discardQueries() {
    this.frameBox = this.tickBox = this.actionBox = this.viewBox = null;
    this.byId = this.byFamily = null;
    if (this._orders.length > 1024) this._orders = new Int32Array(1024);
  }

  sync() {
    const npcs = this.raw, len = npcs.length;
    if (this.rebuild || len !== this.length) {
      this.frameBox = this.tickBox = this.actionBox = this.viewBox = null;
      this.rosterRevision++;
    }
    if (this.rebuild || len < this.length) {
      for (const [npc, record] of this.records) {
        if (npc._indexRecord === record) npc._indexRecord = null;
      }
      this.records.clear(); this.cells.clear(); this.allies.clear(); this.attackers.clear(); this.deadTemps.clear();
      this.liveAdds.clear();
      this.byId = this.byFamily = null;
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
        if (this.byId) addKind(this.byId, npc.npcId, npc);
        if (this.byFamily) addKind(this.byFamily, npc.def?.family, npc);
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

  // Id and family are assigned before joining the roster. Build each index
  // on first use. No quest, map or combat state is cached, and every group
  // stays in roster order when a raid appends or retires actors.
  kind(id, family) {
    if (this.foreign.length || this.duplicates) {
      return this.raw.filter(n => n && (id != null ? n.npcId === id : n.def?.family === family));
    }
    if (id != null) {
      if (!this.byId) {
        this.byId = new Map();
        for (const n of this.raw) if (n) addKind(this.byId, n.npcId, n);
      }
      return this.byId.get(id) ?? EMPTY;
    }
    if (!this.byFamily) {
      this.byFamily = new Map();
      for (const n of this.raw) if (n) addKind(this.byFamily, n.def?.family, n);
    }
    return this.byFamily.get(family) ?? EMPTY;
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

  /** Placement needs a yes/no answer about the current tile, never the
   *  first NPC in roster order. Stop on the first match, including untracked
   *  stand-ins. Repeated references cannot change an occupancy answer. */
  livingAt(x, y, accept) {
    const bucket = this.cells.get(cell(Math.floor(x / CELL), Math.floor(y / CELL)));
    if (bucket) for (const { npc } of bucket) {
      if (npc.x === x && npc.y === y && npc.alive && (!accept || accept(npc))) return true;
    }
    for (const { npc } of this.foreign) {
      if (npc.x === x && npc.y === y && npc.alive && (!accept || accept(npc))) return true;
    }
    return false;
  }

  /** Simulation windows keep whole cells and any distant allies. For a
   *  single query, filter before sorting so looking for a free doorway
   *  doesn't sort the entire street for every square tried. */
  around(x, y, radius, remember = true, exact = false) {
    const x0 = Math.floor((x - radius) / CELL), x1 = Math.floor((x + radius) / CELL);
    const y0 = Math.floor((y - radius) / CELL), y1 = Math.floor((y + radius) / CELL);
    const box = { x0, y0, x1, y1 };
    if (remember) this.candidateBox = box;
    const inside = n => Math.abs(n.x - x) <= radius && Math.abs(n.y - y) <= radius;
    if (this.duplicates) return this.raw.filter(npc => npc && (exact ? inside(npc) :
      npc.ally || cellInBox(Math.floor(npc.x / CELL), Math.floor(npc.y / CELL), box)));
    // Stand-in records without observable fields are checked live. They are
    // uncommon and do not require reading the indexed roster again.
    // The roster positions are collected and sorted as plain numbers (a typed
    // array's native sort) rather than sorting the records with a JS
    // comparator: around 2,000 of them, a few times a second. Positions are
    // unique, so the order is exactly the same.
    let orders = this._orders, n = 0;
    const room = (need) => {
      if (need <= orders.length) return;
      const more = new Int32Array(Math.max(need, orders.length * 2));
      more.set(orders.subarray(0, n));
      orders = this._orders = more;
    };
    room(this.foreign.length + this.allies.size);
    for (const record of this.foreign) if (!exact || inside(record.npc)) orders[n++] = record.order;
    if (!exact) for (const record of this.allies) orders[n++] = record.order;
    if (Number.isFinite(x) && Number.isFinite(y)) {
      for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
        const bucket = this.cells.get(cell(cx, cy));
        if (!bucket) continue;
        room(n + bucket.size);
        for (const record of bucket) {
          if (exact ? inside(record.npc) : !record.npc.ally) orders[n++] = record.order;
        }
      }
    }
    if (n > 1) orders.subarray(0, n).sort();
    // remove() compacts the roster after a summon or wave monster dies.
    // The surviving records' positions point straight into that live array.
    const found = new Array(n), roster = this.raw;
    for (let i = 0; i < n; i++) found[i] = roster[orders[i]];
    return found;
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
    const list = this.around(x, y, radius, false, true);
    if (!this.duplicates && !this.foreign.length) this.actionBox = { x, y, radius, list };
    return list;
  }

  attackerCount(player, permanentOnly = false, radius = null) {
    // The global aggression cap includes faraway attackers. Splash room
    // and the combat HUD only count the ones in the player's near square.
    const x = radius == null ? 0 : Math.round(player.x), y = radius == null ? 0 : Math.round(player.y);
    const attacking = npc => npc?.alive && npc.target === player && (!permanentOnly || !npc.temporary)
      && (radius == null || (Math.abs(npc.x - x) <= radius && Math.abs(npc.y - y) <= radius));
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
      if (this.byId) dropKind(this.byId, n.npcId, n);
      if (this.byFamily) dropKind(this.byFamily, n.def?.family, n);
      this.records.delete(n);
      n._indexRecord = null;
    }
    list.length = this.length = write;
    this.rosterRevision++;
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
