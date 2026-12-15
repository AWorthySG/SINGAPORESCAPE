// Tiny event bus for decoupling game systems from the UI.

// One event's listeners: a Set (returnWorld.js reads and edits these directly),
// plus the array emit walks. A busy fight emits well over a hundred events a
// second, and copying the set for each one was a steady trickle of garbage.
// The array is made again only after the set has changed; it is never edited
// in place, so an emit already walking the old one is untouched by a listener
// that subscribes or unsubscribes part-way through (exactly as with a copy).
class Listeners extends Set {
  constructor() { super(); this.list = null; }
  add(fn) { this.list = null; return super.add(fn); }
  delete(fn) { this.list = null; return super.delete(fn); }
  clear() { this.list = null; super.clear(); }
  snapshot() { return this.list || (this.list = [...this]); }
}

export class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  on(event, fn) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Listeners());
    this.listeners.get(event).add(fn);
    return () => this.off(event, fn);
  }

  off(event, fn) {
    this.listeners.get(event)?.delete(fn);
  }

  // `extra` is an optional second argument for listeners that want it (an
  // 'sfx' event's place in the world); the rest just ignore it.
  emit(event, payload, extra) {
    const set = this.listeners.get(event);
    if (!set) return;
    // A plain Set put in from outside still works: it is copied, as before.
    const list = set instanceof Listeners ? set.snapshot() : [...set];
    for (let i = 0; i < list.length; i++) {
      try {
        list[i](payload, extra);
      } catch (err) {
        console.error(`Error in handler for "${event}":`, err);
      }
    }
  }
}
