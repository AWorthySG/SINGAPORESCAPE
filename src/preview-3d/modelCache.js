// Move the existing record on a hit. Deleting and re-inserting every
// visible model in a Map on every frame repeatedly rebuilds its storage.
// The caller owns the byte budget and knows how to release GPU resources.
export class ModelCache {
  constructor() {
    this.rows = new Map();
    this.clear();
  }
  get size() { return this.rows.size; }
  get oldest() { return this.first?.value; }
  has(key) { return this.rows.has(key); }
  clear() {
    this.rows.clear();
    this.first = this.last = null;
  }
  touch(row) {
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
  get(key) {
    const row = this.rows.get(key);
    if (!row) return;
    this.touch(row);
    return row.value;
  }
  set(key, value) {
    let row = this.rows.get(key);
    if (row) row.value = value;
    else {
      row = { key, value, prev: null, next: null };
      this.rows.set(key, row);
    }
    this.touch(row);
    return value;
  }
  shift() {
    const row = this.first;
    if (!row) return;
    this.rows.delete(row.key);
    this.first = row.next;
    if (this.first) this.first.prev = null;
    else this.last = null;
    return row.value;
  }
}
