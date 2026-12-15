// Module-owned caches survive world changes. Eviction only affects in-memory
// references. The installed content pack is independent of these caches.
import { handsetDevice, lowMemoryDevice } from './deviceProfile.js';
import { gameNow, setGameInterval } from '../core/loop-controller.js';

// On a device short of memory (deviceProfile.js) the baked-art caches keep half
// as much: their count and pixel limits pass through memoryLimit. Eviction is
// the same (oldest first), so the smaller caches only bake again what was
// longest out of sight.
export const LOW_MEMORY = lowMemoryDevice(globalThis);
export const memoryLimit = (limit) => (LOW_MEMORY ? Math.max(1, Math.floor(limit / 2)) : limit);
// A phone itself, not a tablet: it decodes monsters' moving parts smaller too (rigink.js).
export const HANDSET = handsetDevice(globalThis);

const caches = [];
let clock = 0, nextTrim = 0, evicted = 0;
// Pictures kept outside these caches can retire on the same clock of active
// play (fxart.js's boss sheets, on a phone short of memory).
const idleChecks = [];
export const onArtTrim = (check) => { idleChecks.push(check); };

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

// A single soft limit across source pictures, layered rigs and actor lighting.
// Use the same presentation clock for route previews and the current view so
// time in a hidden tab never counts against the protection for either.
const sources = [];
const MIB = 1024 * 1024;
const compact = globalThis.matchMedia?.('(pointer: coarse)')?.matches;
// A computer that says it has plenty of memory (Chrome reports 8 GB at most)
// keeps twice the pictures. At full detail a monster-dense area's moving parts
// alone came to 85-105 MB on a desktop, over the 96 MB budget for good: every
// picture out of sight for 12 s was let go, then decoded and lit again when
// it came back, about one a second through a fight. Stepping down (lower
// graphics, Automatic's steps) halved the budget again, so the slowest
// computers re-decoded the most. Memory is not what they are short of: those
// steps keep 96 MB on such a computer. Phones and computers that don't say
// keep the budgets they had.
const roomy = !compact && !LOW_MEMORY && globalThis.navigator?.deviceMemory >= 8;
const SOURCE_GRACE_MS = 12000;
let budgetBytes = (compact ? 48 : roomy ? 192 : 96) * MIB;
// A picture's decoded size: an <img> once loaded, or a bitmap (a phone's rig parts, rigink.js).
const pictureBytes = (img) => (img.naturalWidth || img.width || 0) * (img.naturalHeight || img.height || 0) * 4;

export class SourceArtCache extends ArtCache {
  constructor({ limit = Infinity, release, layered = false } = {}) {
    super(limit, { manualTrim: true, release });
    this.layered = layered;
    sources.push(this);
  }

  // Hundreds of trees can share one picture. One touch per frame suffices.
  get(key) {
    const row = this.rows.get(key);
    if (!row) return undefined;
    if (row.at !== clock) this.touch(row);
    return row.value;
  }

  store(key, img) {
    this.set(key, img, 0);
    this.include(key, img);
    return img;
  }

  // A rig has multiple images on the same record. A late load can adjust
  // that record's weight but must never bring it back or refresh its age.
  include(key, img) {
    const owner = this.rows.get(key).value;
    const measure = () => {
      const row = this.rows.get(key);
      if (row?.value !== owner) return;
      const bytes = pictureBytes(img);
      if (bytes > 0) {
        row.weight += bytes;
        this.weight += bytes;
      }
    };
    if (img.complete) measure();
    else img.addEventListener?.('load', measure, { once: true });
  }

  // A loaded picture on the record swapped for a smaller copy of itself (a
  // monster's part decoded at phone size, rigink.js): the record weighs the
  // copy from now on. False if the record has gone since (the rig retired).
  replace(key, owner, before, after) {
    const row = this.rows.get(key);
    if (row?.value !== owner) return false;
    const bytes = pictureBytes(after) - pictureBytes(before);
    row.weight += bytes;
    this.weight += bytes;
    return true;
  }

  // A picture decoded off the main thread (offthread.js) takes the place of
  // the empty <img> that held its record while it decoded, and is weighed
  // from now on. Like replace, it renews nothing. False if the record has
  // gone since (or holds another picture): the caller lets the copy go.
  swap(key, before, after) {
    const row = this.rows.get(key);
    if (row?.value !== before) return false;
    const bytes = pictureBytes(after) - pictureBytes(before);
    row.value = after;
    row.weight += bytes;
    this.weight += bytes;
    return true;
  }
}

function sourceBytes() {
  let bytes = 0;
  for (const cache of sources) bytes += cache.weight;
  return bytes;
}

function retireSources(age, constrained, highMemory, burst = 8, overOnly = false) {
  budgetBytes = (highMemory ? 36 : compact ? 48 : roomy ? (constrained ? 96 : 192) : constrained ? 48 : 96) * MIB;
  let bytes = sourceBytes();
  // Compare only the heads of the short LRU lists. Avoid sweeping the whole
  // catalogue or disposing a large batch of rig layers in one frame.
  for (let left = bytes > budgetBytes ? burst : 3; left > 0 && (!overOnly || bytes > budgetBytes); left--) {
    const cutoff = clock - (bytes > budgetBytes ? SOURCE_GRACE_MS : age);
    let oldest;
    for (const cache of sources) {
      if (cache.layered && bytes <= budgetBytes) continue; // normal retirement uses spare frames
      if (cache.first && cache.first.at < cutoff && (!oldest || cache.first.at < oldest.first.at)) oldest = cache;
    }
    if (!oldest) break;
    oldest.evict();
    if (oldest.layered) break;
    // Releasing a source may also have retired its lighting copies.
    bytes = sourceBytes();
  }
}

// Use active play time so a tab switch doesn't empty the scene on resume.
// Derived sprites also have hard per-cache limits during rapid district changes.
let lastConstrained = false, lastHighMemory = false;
export function trimArtCaches(now, constrained, highMemory = false) {
  clock = now;
  lastConstrained = constrained; lastHighMemory = highMemory;
  if (now < nextTrim) return;
  nextTrim = now + 750;
  for (const check of idleChecks) check(now);
  // Keep the per-pass eviction limit and the grace period for nearby art.
  // Under sustained heap pressure let unused sources go a little earlier.
  const age = highMemory ? 25000 : constrained ? 45000 : 120000;
  retireSources(age, constrained, highMemory);
  // The heavier sprite caches use the renderer's spare-frame budget.
  for (const cache of caches) if (!cache.manualTrim) cache.trim(age, 2);
}

// The budget is also kept on the game's own timer, every two seconds of play,
// not only after a drawn frame (main.js): a phone whose frames stall, the very
// one short of memory, drew nothing for long stretches, so let nothing go, and
// its decoded art grew to more than twice the budget. While frames trim, each
// pass waits 750 ms and the timer finds nothing to do; a hidden or idle tab
// pauses it with the game's clock. A timer pass only brings the sources back
// within the budget (art drawn in the last 12 s still stays), and with no frame
// at stake may let more go at once; the ageing of art within the budget is left
// to drawn frames, so a still backdrop behind a menu keeps its pictures.
const TIMER_MS = 2000, TIMER_BURST = 32;
let retiring = null;
function retireOverBudget() {
  const now = gameNow();
  if (now < nextTrim) return;
  clock = now;
  nextTrim = now + 750;
  retireSources(Infinity, lastConstrained, lastHighMemory, TIMER_BURST, true);
}
export function retireArtOnTimer() {
  retiring ??= setGameInterval(retireOverBudget, TIMER_MS);
}

export function artCacheStats() {
  let entries = 0;
  for (const cache of caches) entries += cache.size;
  // Entries cover every cache. Bytes estimate decoded RGBA for the shared
  // source budget only, excluding derived sprite caches, GPU atlases, browser
  // overhead and compressed downloads. Protected art may exceed the target.
  return { entries, evicted, bytes: sourceBytes(), budgetBytes };
}
