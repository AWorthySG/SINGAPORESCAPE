// Short-lived drawing resources only. Each module owns one cache, so a new
// world never registers another cleanup callback. Decoded art on disk stays
// in the content pack. Only our in-memory references are retired here.
const caches = [];
let clock = 0, nextTrim = 0, evicted = 0;

export class ArtCache {
  constructor(limit) {
    this.limit = limit;
    this.rows = new Map();
    this.first = this.last = null;
    caches.push(this);
  }
  get size() { return this.rows.size; }
  clear() {
    this.rows.clear();
    this.first = this.last = null;
  }
  get(key) {
    const row = this.rows.get(key);
    if (!row) return undefined;
    this.touch(row);
    return row.value;
  }
  set(key, value) {
    let row = this.rows.get(key);
    if (!row) {
      if (this.size >= this.limit) this.evict();
      row = { key, value, at: clock, prev: null, next: null };
      this.rows.set(key, row);
    } else row.value = value;
    this.touch(row);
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
  evict() {
    this.rows.delete(this.first.key);
    this.first = this.first.next;
    if (this.first) this.first.prev = null;
    else this.last = null;
    evicted++;
  }
}

// Use active play time so a tab switch doesn't empty the scene on resume.
// A hard per-cache limit also applies during rapid district changes.
export function trimArtCaches(now, constrained) {
  clock = now;
  if (now < nextTrim) return;
  nextTrim = now + 750;
  const cutoff = now - (constrained ? 45000 : 120000);
  for (const cache of caches) {
    // Drop at most two old entries per cache per pass, with no full scan.
    for (let i = 0; i < 2 && cache.first && cache.first.at < cutoff; i++) cache.evict();
  }
}

export function artCacheStats() {
  let entries = 0;
  for (const cache of caches) entries += cache.size;
  return { entries, evicted };
}
