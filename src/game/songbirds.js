// Songbird Keeping (src/data/songbirds.js): your birds, the bird corner,
// training sessions and the Sunday contest.
//
// Your birds are a roster, not items: each { uid, kind, name, song, sessions,
// contestDay }, as many as your cages (cagesAt). The bird corner is a board and
// a row of cage hooks in Kampong Glam, placed at run time (so world.js and its
// seeded layout are left alone). Training is the 'songbird' player action
// (game.js hands its tick here): stand at a hook and your bird sings for
// SESSION_TICKS, however you tap; it pauses three times for an answer, and a
// whistle in a pause's window (whistle(), the window's big button) teaches it
// more. Auto train (the auto gather switch) starts the next session as one
// ends, with your best bird you have food for, and answers two pauses of
// three, so an hour at the corner is an honest hour of sessions
// (tools/balance/songbirdxp.mjs measures it, as hawkerxp.mjs does the stall's).
//
// Saved as game.songbirds (save.js), optional on load: an older save has no birds.
import { BIRD_BY_ID, SESSION_TICKS, PAUSE_AT, PAUSE_WINDOW, SESSION_BASE, SESSION_ANSWER, AUTO_ANSWERS, SONG_STEP,
  cagesAt, CONTEST_EVERY, CONTEST_DAY, CONTEST_TICKS, CONTEST_LUCK, PRIZES, rivalsFor, HUNTER_CALL, CORNER_ANCHOR, CORNER_HOOKS } from '../data/songbirds.js';
import { DAY_CYCLE_MS } from '../config.js';
import { resourceTier } from '../data/resourcelevels.js';
import { unlockFx } from './skillunlocks.js';
import { TERRAIN } from '../data/world.js';

const SKILL = 'songbirds';

// Training pays each session's listed XP times this multiple at your tier,
// eased between the listed tiers on a log scale and held past the last. Fitted
// with `node tools/balance/songbirdxp.mjs --fit` so an hour of auto train with
// the best bird your level can keep pays the gathering skills' hour.
export const SONGBIRD_XP_MULT = [[1, 720], [10, 740], [30, 1000], [45, 1800], [60, 1500], [99, 1000], [150, 1600], [200, 2000], [300, 3400], [500, 1900]];
export function songbirdXpMult(level) {
  const lvl = resourceTier(level);
  const t = SONGBIRD_XP_MULT;
  if (lvl <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) {
    const [l1, m1] = t[i];
    if (lvl > l1) continue;
    const [l0, m0] = t[i - 1];
    return m0 * (m1 / m0) ** (Math.log(lvl / l0) / Math.log(l1 / l0));
  }
  return t[t.length - 1][1];
}

/** The island's day number, and whether it's contest Sunday. */
export const islandDay = (game) => Math.floor((game.playMs || 0) / DAY_CYCLE_MS);
export const isContestDay = (game) => islandDay(game) % CONTEST_EVERY === CONTEST_DAY;
export const contestIn = (game) => (CONTEST_DAY - (islandDay(game) % CONTEST_EVERY) + CONTEST_EVERY) % CONTEST_EVERY;

const OPEN = new Set([TERRAIN.GRASS, TERRAIN.DARKGRASS, TERRAIN.SAND, TERRAIN.PATH, TERRAIN.STONE, TERRAIN.WOOD]);
/** The first free w x h patch of walkable open ground spiralling out from `anchor`, in its region: { x, y } or null. */
function findOpen(world, anchor, w, h, reach = 16) {
  const zone = world.zoneAt?.(anchor.x, anchor.y)?.name;
  const free = (x0, y0) => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      if (!world.inBounds(x, y) || world.isBlocked(x, y) || world.objectAt(x, y) || !OPEN.has(world.terrainAt(x, y))) return false;
      if (zone && world.zoneAt?.(x, y)?.name !== zone) return false;
    }
    return true;
  };
  for (let r = 0; r <= reach; r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      if (free(anchor.x + dx, anchor.y + dy)) return { x: anchor.x + dx, y: anchor.y + dy };
    }
  }
  return null;
}

export class Songbirds {
  constructor(game) {
    this.game = game;
    this.birds = [];       // your roster: [{ uid, kind, name, song, sessions, contestDay }] (saved)
    this.nextUid = 1;
    this.sessions = 0; this.ribbons = 0; this.wins = 0; this.prizes = 0;   // totals, ever (saved)
    this.hooks = [];
    const w = game.world;
    // The bird corner: a row of cage hooks with a walkway in front, and its board.
    this.origin = w?.addObject ? findOpen(w, w.authoredTile?.(CORNER_ANCHOR) ?? CORNER_ANCHOR, CORNER_HOOKS * 2, 2) : null;
    if (this.origin) {
      const o = this.origin;
      this.board = w.addObject('bird_corner', o.x, o.y, { wasWalkable: true });
      for (let i = 0; i < CORNER_HOOKS - 1; i++) {
        const hook = w.addObject('bird_hook', o.x + 2 + i * 2, o.y, { slot: i, wasWalkable: true });
        // The cage empties as soon as the player switches or stops training.
        Object.defineProperty(hook, 'bird', { get: () => {
          const a = game.player.action;
          return a?.type === 'songbird' && a.obj === hook && a.t > 0 ? this.bird(a.uid)?.kind || null : null;
        } });
        this.hooks.push(hook);
      }
    }
  }

  get level() { return this.game.skills.level(SKILL); }
  cages() { return cagesAt(this.level); }
  bird(uid) { return this.birds.find((b) => b.uid === uid) || null; }
  kindOf(b) { return BIRD_BY_ID[b?.kind] || null; }
  /** Does any bird on your roster sing its kind's full song? (Music's tune, Hunter's call.) */
  fullSong() { return this.birds.some((b) => b.song >= this.kindOf(b).maxSong); }
  /** Hunter: a full-song bird calls the wild ones close (skillunlocks.js adds it to the second-catch chance). */
  hunterCall() { return this.fullSong() ? HUNTER_CALL : 0; }

  // ---------------- Buying ----------------
  keeperLimit(kind) {
    const k = BIRD_BY_ID[kind];
    if (!k?.price || this.level < k.level) return 0;
    return Math.max(0, Math.min(this.cages() - this.birds.length, Math.floor(this.game.inventory.count('coins') / k.price)));
  }
  /** Each fledgling needs its own cage and training record. Return the first
   *  bird so the usual single purchase can still go straight to training. */
  buy(kind, n = 1) {
    const g = this.game, k = BIRD_BY_ID[kind];
    if (!k?.price || !Number.isSafeInteger(n) || n < 1) return false;
    if (this.level < k.level) { g.msg(`You need a Songbird Keeping level of ${k.level} to keep ${aOrAn(k.name.toLowerCase())}.`); return false; }
    if (this.birds.length >= this.cages()) { g.msg(`You have no empty cage: you can keep ${this.cages()} bird${this.cages() > 1 ? 's' : ''} at your level. Let one go to a friend at the corner first.`); return false; }
    if (this.birds.length + n > this.cages()) { g.msg(`You need ${n} empty cages for those fledglings.`); return false; }
    if (n > this.keeperLimit(kind)) { g.msg(`A ${k.name.toLowerCase()} fledgling costs ${k.price.toLocaleString('en-GB')} coins.`); return false; }
    const birds = Array.from({ length: n }, () => ({ uid: this.nextUid++, kind: k.id, name: k.name, song: 0, sessions: 0, contestDay: -1 }));
    this.birds.push(...birds);
    g.inventory.remove('coins', k.price * n);
    g.msg(n === 1 ? `You take home a hand-reared ${k.name.toLowerCase()} (${k.local}). Feed it ${foodName(k)} and train its song at the bird corner.`
      : `You take home ${n} hand-reared ${k.name.toLowerCase()} fledglings. Feed them ${foodName(k)} and train their songs at the bird corner.`, 'level');
    g.bus.emit('songbirds');
    g.saveSoon = true;
    return birds[0];
  }
  /** Give a bird to a friend at the corner (it frees a cage; no coins: birds aren't sold on). */
  rehome(uid) {
    const g = this.game, b = this.bird(uid);
    if (!b) return false;
    this.birds = this.birds.filter((x) => x !== b);
    g.msg(`You give your ${b.name.toLowerCase()} to a friend at the bird corner, who promises to hang it in the morning sun.`);
    g.bus.emit('songbirds');
    g.saveSoon = true;
    return true;
  }

  // ---------------- Training (the 'songbird' action, game.js) ----------------
  /** XP a session with `kind` and `answers` pays (before the life-skill rates Skills.addXp adds). */
  sessionXp(kind, answers) { return (BIRD_BY_ID[kind]?.xp || 0) * songbirdXpMult(this.level) * (SESSION_BASE + SESSION_ANSWER * answers); }
  /** The best bird you can train now (its food in your pack), or null. */
  bestBird() {
    const inv = this.game.inventory;
    return [...this.birds].sort((a, b) => this.kindOf(b).level - this.kindOf(a).level || a.song - b.song)
      .find((b) => inv.count(this.kindOf(b).feed) > 0) || null;
  }
  /** Why `uid` (or your best) can't train at a hook now, or ''. */
  whyNot(uid = null) {
    if (!this.birds.length) return 'You have no songbirds yet. The bird corner\'s keeper (its board) has hand-reared fledglings.';
    const b = uid ? this.bird(uid) : this.bestBird();
    if (!b) return `Your birds are hungry: bring their food (${[...new Set(this.birds.map((x) => foodName(this.kindOf(x))))].join(', ')}).`;
    if (this.game.inventory.count(this.kindOf(b).feed) <= 0) return `Your ${b.name.toLowerCase()} needs ${foodName(this.kindOf(b))} for a session.`;
    return '';
  }
  /** Walk to a hook and train (`uid`, or your best bird). */
  train(hook, uid = null) {
    const g = this.game, why = this.whyNot(uid);
    if (why) { g.msg(why); return false; }
    const cur = g.player.action;
    if (cur?.type === 'songbird' && cur.obj === hook && cur.t > 0) return true;   // already singing here
    return g.beginAction({ type: 'songbird', obj: hook, uid: uid || this.bestBird().uid, pick: !!uid, t: 0, answers: 0, answered: [] }, { x: hook.x, y: hook.y }, true);
  }
  /** The pause whose window is open now in a session (its index), or -1. */
  pauseOpen(a) { return PAUSE_AT.findIndex((at) => a.t >= at && a.t < at + PAUSE_WINDOW); }
  /** Whistle back: answers the open pause once. Returns whether it did. */
  whistle() {
    const a = this.game.player.action;
    if (a?.type !== 'songbird' || !(a.t > 0)) return false;
    const i = this.pauseOpen(a);
    if (i < 0 || a.answered.includes(i)) return false;
    a.answered.push(i); a.answers++;
    this.game.bus.emit('songbirds', 'answer');
    return true;
  }

  tickAction(a) {
    if (a.contest) return this.tickContest(a);
    const g = this.game, hook = a.obj;
    if (!g._isReached({ x: hook.x, y: hook.y }, true)) { if (!g.player.isMoving) g.player.clearAction(); return; }
    if (a.t === 0) {
      if (!a.pick) a.uid = this.bestBird()?.uid || a.uid;
      const why = this.whyNot(a.uid);
      if (why) { g.msg(why); g.player.clearAction(); return; }
      const b = this.bird(a.uid);
      // A handful of its favourite food, to start (a skill unlock's light hand saves it now and then).
      if (!(Math.random() < (unlockFx(g, SKILL).feed || 0))) g.inventory.remove(this.kindOf(b).feed, 1);
      g.player.stop();
    }
    a.t++;
    if (g.autoGather) { const i = this.pauseOpen(a); if (i >= 0 && i < AUTO_ANSWERS && !a.answered.includes(i)) this.whistle(); }
    g.bus.emit('songbirds', PAUSE_AT.includes(a.t) ? 'pause' : 'tick');
    if (a.t < SESSION_TICKS) return;
    this._finish(a);
    if (g.autoGather && this.bestBird()) Object.assign(a, { t: 0, answers: 0, answered: [] });
    else g.player.clearAction();
    g.bus.emit('songbirds');
  }

  _finish(a) {
    const g = this.game, b = this.bird(a.uid);
    if (!b) return;
    const k = this.kindOf(b);
    g.skills.addXp(SKILL, this.sessionXp(k.id, a.answers));
    const before = b.song;
    const extra = Math.random() < (unlockFx(g, SKILL).song || 0) ? 1 : 0;   // a skill unlock's patient ear
    b.song = Math.min(k.maxSong, b.song + SONG_STEP + a.answers + extra);
    b.sessions++; this.sessions++;
    g.msg(b.song > before ? `Your ${b.name.toLowerCase()} sings ${['shyly', 'sweetly', 'brightly', 'beautifully'][a.answers]}: its song grows (${b.song}/${k.maxSong}).`
      : `Your ${b.name.toLowerCase()} sings its full song, ${['shyly', 'sweetly', 'brightly', 'beautifully'][a.answers]}.`);
    if (before < k.maxSong && b.song >= k.maxSong) g.msg(`Your ${b.name.toLowerCase()} has learned its full song! It can enter contests at its best, and it calls the wild birds close when you hunt.`, 'level');
    g.bus.emit('sfx', 'gather:songbird');
    g.saveSoon = true;
  }

  // ---------------- The Life skills shortcut (quickbar.js) ----------------
  hint() {
    if (!this.birds.length) return 'Buy a fledgling at the bird corner';
    if (isContestDay(this.game) && this.birds.some((b) => !this.whyNotContest(b.uid))) return 'Sunday: the singing contest is on!';
    return this.bestBird() ? 'Train your birds, auto train on' : 'Bring your birds\' food';
  }
  /** To the bird corner: a free cage hook with your best bird and auto train on, else its board. */
  goTrain() {
    const g = this.game;
    if (!this.bestBird() || !this.hooks.length) { if (this.board) g.goToObject(this.board); else return false; if (!this.birds.length) return true; g.msg(this.whyNot(), 'system'); return true; }
    if (!g.autoGather) g.toggleAutoGather(true);
    return g.goToObject(this.hooks[0]);
  }

  // ---------------- The Sunday contest ----------------
  /** Why `uid` can't sing in today's contest, or ''. */
  whyNotContest(uid) {
    const b = this.bird(uid);
    if (!isContestDay(this.game)) { const n = contestIn(this.game); return `The singing contest is on Sundays: ${n} day${n > 1 ? 's' : ''} to go.`; }
    if (!b) return 'Which bird?';
    if (b.contestDay === islandDay(this.game)) return `Your ${b.name.toLowerCase()} has already sung today.`;
    return '';
  }
  /** Enter a bird in today's contest: a round of CONTEST_TICKS at the board (the 'contest' job of the action). */
  enter(uid) {
    const g = this.game, why = this.whyNotContest(uid);
    if (why) { g.msg(why); return false; }
    if (!this.board) return false;
    return g.beginAction({ type: 'songbird', obj: this.board, contest: true, uid, t: 0 }, { x: this.board.x, y: this.board.y }, true);
  }
  /** A contest round's tick (from tickAction, for the board). */
  tickContest(a) {
    const g = this.game;
    if (!g._isReached({ x: a.obj.x, y: a.obj.y }, true)) { if (!g.player.isMoving) g.player.clearAction(); return; }
    if (a.t === 0) {
      const why = this.whyNotContest(a.uid);
      if (why) { g.msg(why); g.player.clearAction(); return; }
      this.bird(a.uid).contestDay = islandDay(g);
      g.player.stop();
      g.msg('The judges lean in, and the corner falls quiet...');
    }
    if (++a.t < CONTEST_TICKS) { g.bus.emit('songbirds', 'tick'); return; }
    g.player.clearAction();
    this.judge(a.uid, Math.random());
  }
  /** Score a bird's round (`luck` 0..1) against the regulars, and give its prize: the place (0 = 1st). */
  judge(uid, luck) {
    const g = this.game, b = this.bird(uid), k = this.kindOf(b);
    const score = b.song + resourceTier(k.level) / 10 + luck * CONTEST_LUCK;
    const place = rivalsFor(k).filter((r) => r > score).length;
    const p = PRIZES[place];
    const coins = Math.round(k.price * p.coins);
    if (coins) { g.inventory.add('coins', coins); this.prizes += coins; }
    g.skills.addXp(SKILL, this.sessionXp(k.id, AUTO_ANSWERS) * p.xp);
    if (place < 3) this.ribbons++;
    if (place === 0) this.wins++;
    g.msg(`Your ${b.name.toLowerCase()} places ${p.place} in the Sunday singing contest${coins ? `: ${coins.toLocaleString('en-GB')} coins${place < 3 ? ' and a ribbon' : ''}` : ''}.`, place === 0 ? 'level' : undefined);
    if (place === 0) g.banner?.(`<span class="big">Contest winner!</span>Your ${b.name.toLowerCase()} sang the corner's best song`);
    g.bus.emit('songbirds');
    g.saveSoon = true;
    return place;
  }

  // ---------------- Saving ----------------
  serialize() {
    return { birds: this.birds.map((b) => ({ ...b })), nextUid: this.nextUid, sessions: this.sessions, ribbons: this.ribbons, wins: this.wins, prizes: this.prizes };
  }
  load(data) {
    if (!data || typeof data !== 'object') return;
    const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
    this.birds = (Array.isArray(data.birds) ? data.birds : []).filter((b) => b && BIRD_BY_ID[b.kind]).slice(0, 8).map((b, i) => ({
      uid: num(b.uid) || i + 1, kind: b.kind, name: typeof b.name === 'string' && b.name.length <= 40 ? b.name : BIRD_BY_ID[b.kind].name,
      song: Math.min(BIRD_BY_ID[b.kind].maxSong, num(b.song)), sessions: num(b.sessions), contestDay: Number.isFinite(b.contestDay) ? Math.floor(b.contestDay) : -1 }));
    this.nextUid = Math.max(num(data.nextUid), ...this.birds.map((b) => b.uid + 1), 1);
    this.sessions = num(data.sessions); this.ribbons = num(data.ribbons); this.wins = num(data.wins); this.prizes = num(data.prizes);
  }
}

const foodName = (k) => {
  const n = { chilli: 'chillies', kangkong: 'kangkong', sweet_potato: 'sweet potato', rambutan: 'rambutans', mangosteen: 'mangosteens', ginseng: 'ginseng',
    durian: 'durian', lingzhi: 'lingzhi', snow_lotus: 'snow lotus', starbloom: 'starbloom', peach_of_immortality: 'peaches', moon_orchid: 'moon orchid', eternal_lotus: 'eternal lotus' }[k?.feed];
  return n || 'its food';
};
const aOrAn = (w) => `${/^[aeiou]/i.test(w) ? 'an' : 'a'} ${w}`;
