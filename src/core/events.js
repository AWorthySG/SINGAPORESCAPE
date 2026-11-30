// Tiny event bus for decoupling game systems from the UI.
export class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  on(event, fn) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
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
    for (const fn of [...set]) {
      try {
        fn(payload, extra);
      } catch (err) {
        console.error(`Error in handler for "${event}":`, err);
      }
    }
  }
}
