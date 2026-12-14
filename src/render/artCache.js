// Short-lived drawing resources only. Each module owns one cache, so a new
// world never registers another cleanup callback. Decoded art on disk stays
// in the content pack. Only our in-memory references are retired here.
const caches = [];
let clock = 0, nextTrim = 0, evicted = 0;

export class ArtCache {
  constructor(limit, { maxWeight = Infinity, release = null, manualTrim = false } = {}) {
    this.limit = limit;
    this.maxWeight = maxWeight;
    this.weight = 0;
    this.release = release;
    this.manualTrim = manualTrim;
    this.rows = new Map();
    this.first = this.last = null;
    caches.push(this);
  }
  get size() { return this.rows.size; }
  clear() {
    if (this.release) for (const row of this.rows.values()) this.release(row.value);
    this.rows.clear();
    this.weight = 0;
    this.first = this.last = null;
  }
  // A completed image conversion can publish only to its own entry. It
  // shouldn't renew an image the player hasn't actually looked at again.
  peek(key) { return this.rows.get(key)?.value; }
  get(key) {
    const row = this.rows.get(key);
    if (!row) return undefined;
    this.touch(row);
    return row.value;
  }
  set(key, value, weight = 1) {
    let row = this.rows.get(key);
    if (!row) {
      row = { key, value, weight, at: clock, prev: null, next: null };
      this.rows.set(key, row);
    } else {
      this.weight -= row.weight;
      if (value !== row.value) this.release?.(row.value);
      row.value = value;
      row.weight = weight;
    }
    this.weight += weight;
    this.touch(row);
    // One oversized picture must remain valid for the draw that requested it.
    while (this.size > 1 && (this.size > this.limit || this.weight > this.maxWeight)) this.evict();
    return value;
  }
  // Re-link a hit in place. Deleting and reinserting keys every frame
  // rebuilds Map storage during busy fights even with a fixed entry count.
  touch(row) {
    row.at = clock;
    if (row === this.last) return;
    if (row.prev) row.prev.next = row.next;
    else if (this.first === row) this.first = row.next;
    if (row.next) row.next.prev = row.prev;
    row.prev = this.last;
    row.next = null;
    if (this.last) this.last.next = row;
    else this.first = row;
    this.last = row;
  }
  delete(key) {
    const row = this.rows.get(key);
    if (!row) return false;
    this.evict(row);
    return true;
  }
  evict(row = this.first) {
    this.rows.delete(row.key);
    if (row.prev) row.prev.next = row.next;
    else this.first = row.next;
    if (row.next) row.next.prev = row.prev;
    else this.last = row.prev;
    this.weight -= row.weight;
    this.release?.(row.value);
    evicted++;
  }
  trim(age, budget) {
    const cutoff = clock - age;
    while (budget-- > 0 && this.first && this.first.at < cutoff) this.evict();
  }
}

// Use active play time so a tab switch doesn't empty the scene on resume.
// A hard per-cache limit also applies during rapid district changes.
export function trimArtCaches(now, constrained) {
  clock = now;
  if (now < nextTrim) return;
  nextTrim = now + 750;
  const age = constrained ? 45000 : 120000;
  // The heavier sprite caches use the renderer's spare-frame budget.
  for (const cache of caches) if (!cache.manualTrim) cache.trim(age, 2);
}

export function artCacheStats() {
  let entries = 0;
  for (const cache of caches) entries += cache.size;
  return { entries, evicted };
}
