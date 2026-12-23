// Visiting schools are tied to a single bank. They determine the species and
// double cast progress there, without awarding a separate haul. World-event
// shoals supply their own school for the duration of the event.
import { getItem } from '../data/items.js';
import { fishingPool } from '../data/fishingWaters.js';
import { chebyshev } from '../core/utils.js';
import { mulberry32, PET_SEED } from './pets.js';

export const FISH_SCHOOL = { on: true };
export const SCHOOL_GAP = [200, 400];   // 2–4 minutes between visits
export const SCHOOL_STAY = [34, 66];    // about 20–40 seconds
export const SCHOOL_NEAR = 14;
export const SCHOOL_SEEN = 16;
export const SCHOOL_MAX = 2;
export const SCHOOL_AUTO = 10;
export const SCHOOL_SAME_KIND = 0.6;
const RETRY = 50;
const fishName = id => getItem(id).name.replace(/^Raw /, '').toLowerCase();

export class FishSchools {
  constructor(game) {
    this.game = game;
    this.list = [];
    this.nextAt = null;
    this.rand = mulberry32(((PET_SEED.value ?? Date.now()) ^ 0x2c1b3c6d) >>> 0);
    game.bus.on('tick', () => this.tick());
  }

  _between([a, b]) { return a + Math.floor(this.rand() * (b - a + 1)); }

  /** Check expiry here as well as on the tick bus. An action may resolve
   *  before the bus has announced that the school has left. */
  at(obj) {
    const now = this.game.tickCount || 0;
    if (obj?.eventSchool) return now < obj.eventSchool.until ? obj.eventSchool : null;
    if (FISH_SCHOOL.on) {
      for (const s of this.list) if (s.obj === obj && now < s.until) return s;
    }
    return null;
  }

  prune() {
    const g = this.game, t = g.tickCount || 0;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const s = this.list[i];
      if (t >= s.until) this.leave(s, true);
      else if (!fishingPool(g, s.obj.def).some(c => c.id === s.fishId)) this.leave(s);
    }
  }

  tick() {
    const t = this.game.tickCount || 0;
    this.prune();
    if (!FISH_SCHOOL.on) return;
    if (this.nextAt === null) this.nextAt = t + this._between(SCHOOL_GAP);
    if (t < this.nextAt) return;
    this.nextAt = t + (this.list.length < SCHOOL_MAX && this.spawn() ? this._between(SCHOOL_GAP) : RETRY);
  }

  _spots() {
    const g = this.game, p = g.playerTile(), w = g.world, r = SCHOOL_NEAR;
    const near = [];
    if (w.objectsIn) w.objectsIn(p.x - r, p.y - r, p.x + r, p.y + r, near);
    else for (const o of w.objects) if (chebyshev(p.x, p.y, o.x, o.y) <= r) near.push(o);
    return near.filter(o => o.def?.type === 'fishing' && !o.worldEvent && !this.at(o) && fishingPool(g, o.def).length);
  }

  /** Roll the species once with the same odds as an ordinary cast. */
  spawn(obj = null) {
    const g = this.game;
    if (!g.player?.alive || obj?.worldEvent) return null;
    if (!obj) {
      let spots = this._spots();
      if (!spots.length) return null;
      const a = g.player.action;
      if (a?.type === 'fish' && a.obj && this.rand() < SCHOOL_SAME_KIND) {
        const same = spots.filter(o => o.objId === a.obj.objId);
        if (same.length) spots = same;
      }
      obj = spots[Math.floor(this.rand() * spots.length)];
    }
    const list = fishingPool(g, obj.def);
    const existing = this.at(obj);
    if (existing && list.some(c => c.id === existing.fishId)) return existing;
    if (existing) this.leave(existing);
    if (!list.length) return null;
    let r = this.rand() * list.reduce((n, c) => n + (c.weight || 1), 0);
    const fish = list.find(c => (r -= c.weight || 1) < 0) || list[0];
    const t = g.tickCount || 0;
    const school = { obj, fishId: fish.id, from: t, until: t + this._between(SCHOOL_STAY) };
    obj.schoolFish = fish.id;
    this.list.push(school);
    const p = g.playerTile();
    if (chebyshev(p.x, p.y, obj.x, obj.y) <= SCHOOL_SEEN) {
      g.msg(`School at ${obj.def.name}! Catch only ${fishName(fish.id)} in half the time while the swirl lasts.`, 'level');
    }
    this._autoFollow(school);
    g.bus.emit('fishschool');
    return school;
  }

  _autoFollow(s) {
    const g = this.game, a = g.player.action;
    if (!g.autoGather || g.autoQuest || g._autoLife?.fieldFind || a?.type !== 'fish' || a.releaseCatch || !a.obj
      || a.obj.worldEvent || a.obj === s.obj || a.obj.objId !== s.obj.objId || this.at(a.obj)) return;
    const p = g.playerTile();
    if (chebyshev(p.x, p.y, s.obj.x, s.obj.y) > SCHOOL_AUTO) return;
    if (g._gatherAt(s.obj)) g.msg('Auto gather follows the school.', 'system');
  }

  leave(s, timedOut = false) {
    const i = this.list.indexOf(s);
    if (i < 0) return;
    this.list.splice(i, 1);
    delete s.obj.schoolFish;
    const g = this.game, p = g.playerTile();
    if (timedOut && chebyshev(p.x, p.y, s.obj.x, s.obj.y) <= SCHOOL_SEEN) g.msg(`The school of ${fishName(s.fishId)} swims off.`);
    g.bus.emit('fishschool');
  }
}
