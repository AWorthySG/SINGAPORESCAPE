import { TILE } from '../config.js';
import { smoothDamp } from '../engine/camera.js';
import { PhoneFraming } from './phoneFraming.js';
import { regionTagline } from '../data/regiontaglines.js';
import { BOSS_TYPES } from '../data/bossTypes.js';

// Camera direction and one-off moments that make the world feel alive: the
// camera leads a little in the direction you walk and pushes in during fights,
// a boss's first engagement plays a short entrance (camera eases toward it,
// name banner, a roar), a boss's death slows time for a beat, and entering a
// region shows its name as a title card. Nothing here pauses the game or holds
// up input. The only thing saved is which regions you have ever been greeted in
// (`seenRegions`), so a region's first-ever card can be the grand one; the rest
// is per session and cosmetic.
//
// The UI hears about each moment on the bus ('titleCard', 'bossIntro' with the
// boss's id, 'bossIntroEnd'): ui/cinematicui.js draws the grand title card and
// the letterbox bars, and the music can play its own sting.

export const BOSS_INTRO_MS = 1500;     // the whole entrance, then control as normal
export const BOSS_ROAR_AT = 380;       // ms into the entrance the boss roars (shake + sound)
export const TITLE_CARD_MS = 2800;     // a region's name fades in, holds, fades out
export const TITLE_GRAND_MS = 3800;    // the first time ever: a grander card, held longer
export const TITLE_FIGHT_MS = 1500;    // mid-fight: a quick one, so it doesn't sit over the fight
export const TITLE_GAP_MS = 8000;      // never two cards this close (border hopping)
export const GRAND_ZOOM_OUT = 0.06;    // a first visit: the camera eases out this much and back
export const LEAD_MAX = 48;            // how far ahead (world px, 1.5 tiles) the camera leads
export const LEAD_MS = 720;            // lead = walking velocity x this (a walk ~1.2 tiles, a run the cap)
export const FIGHT_ZOOM = 1.06;        // gentle push-in while fighting
export const INTRO_ZOOM = 1.1;         // and a touch more for a boss entrance
export const FIGHT_ZOOM_HOLD = 1500;   // ms after the last fight before easing back out
export const DEATH_SLOWMO_MS = 700;    // a boss death: time runs slow, easing back to normal
export const DEATH_FLASH_MS = 240;     // ...under a quick white flash

const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** How far the camera moves toward the boss (0..1) and the intro's banner
 *  visibility (0..1), at `t` ms into a boss entrance. Eases in, holds, eases out. */
export function introCurve(t) {
  if (t < 0 || t >= BOSS_INTRO_MS) return { pan: 0, banner: 0 };
  const pan = t < 300 ? ease(t / 300) : t < BOSS_INTRO_MS - 320 ? 1 : ease((BOSS_INTRO_MS - t) / 320);
  const banner = t < 250 ? ease(t / 250) : t < BOSS_INTRO_MS - 260 ? 1 : ease((BOSS_INTRO_MS - t) / 260);
  return { pan, banner };
}

/** A title card's opacity at `t` ms after it began: fades in, holds, fades out
 *  (over `dur` ms, the card's own length). */
export function titleAlpha(t, dur = TITLE_CARD_MS) {
  if (t < 0 || t >= dur) return 0;
  const fin = Math.min(500, dur * 0.25), fout = Math.min(700, dur * 0.3);
  if (t < fin) return ease(t / fin);
  if (t > dur - fout) return ease((dur - t) / fout);
  return 1;
}

/** The letterbox bars' extent (0..1) at `t` ms into a boss entrance: they slide
 *  in quickly, hold while the boss takes the stage, and slide away at the end. */
export function letterboxCurve(t) {
  if (t < 0 || t >= BOSS_INTRO_MS) return 0;
  if (t < 260) return ease(t / 260);
  if (t > BOSS_INTRO_MS - 340) return ease((BOSS_INTRO_MS - t) / 340);
  return 1;
}

/** The camera's zoom during a first-ever title card: out by GRAND_ZOOM_OUT at
 *  the card's middle and back to 1 as it fades (a slow, gentle breath). */
export function grandZoom(t, dur = TITLE_GRAND_MS) {
  if (t <= 0 || t >= dur) return 1;
  return 1 - GRAND_ZOOM_OUT * Math.sin(Math.PI * t / dur);
}

/**
 * Where the camera's walking lead heads for (world px), from the player's
 * velocity (px per ms): ahead in the direction you walk, capped at LEAD_MAX,
 * and nothing while fighting (the fight stays framed) or under Reduce motion.
 */
export function leadTarget(vx, vy, { calm = false, fighting = false } = {}) {
  if (calm || fighting) return { x: 0, y: 0 };
  let x = vx * LEAD_MS, y = vy * LEAD_MS;
  const len = Math.hypot(x, y);
  if (len > LEAD_MAX) { x = x / len * LEAD_MAX; y = y / len * LEAD_MAX; }
  return { x, y };
}

/** Reduce motion: the Settings switch or the browser's own preference. Asked
 *  every frame, so the media query is made once (its `matches` stays live): a
 *  new one each frame cost the browser a style lookup and an object. */
let _calmFn = null, _calmQuery = null;
function calmOf(game) {
  if (game.reduceMotion) return true;
  try {
    const mm = globalThis.matchMedia;
    if (mm !== _calmFn) {
      _calmQuery = mm ? globalThis.matchMedia('(prefers-reduced-motion: reduce)') : null;
      _calmFn = mm;
    }
    return !!_calmQuery?.matches;
  } catch { return false; }
}

export class Cinematics {
  constructor() {
    this.now = 0;                 // ms of play this session (the clock for everything here)
    this.seenBosses = new Set();  // npcIds whose entrance already played this session
    this.intro = null;            // { npc, t, name, level, roared }
    this.title = null;            // { name, sub, line, levels, t, dur, grand }
    this._titleAt = -Infinity;
    this._titleLast = new Map();  // region -> when its card showed (once a session each)
    this.seenRegions = new Set(); // regions ever greeted with a grand card (saved; save.js)
    this.flash = 0;               // ms of boss-death flash left
    this.slowMo = 0;              // ms of boss-death slow motion left
    this.inFight = false;         // worked out once a tick
    this._fightUntil = 0;
    this.zoomK = 1;
    this._zoomSt = { v: 0 };
    this.lead = { x: 0, y: 0 };
    this._leadSt = { x: { v: 0 }, y: { v: 0 } };
    this._last = null;            // the player's previous render centre (for velocity)
    this.focus = { x: 0, y: 0 };  // the point the camera follows this frame (reused)
    this.phoneFrame = this.engagedBoss = null;
    this.held = false;            // true behind the title screen: cards wait (main.js)
  }

  /** Start a boss's entrance if this is the first time it has engaged you this
   *  session. World Bosses already arrive with their own banner, so they skip it.
   *  Under Reduce motion there is none (it still counts as seen, so it never
   *  turns up later in the session mid-fight). Auto battle grinding the same
   *  boss sees it once: the first engagement of the session. */
  bossEngaged(npc, calm = false) {
    if (!npc || !npc.def || !npc.def.boss || npc.worldBoss || npc.def.worldBoss) return false;
    if (this.seenBosses.has(npc.npcId) || this.intro) return false;
    this.seenBosses.add(npc.npcId);
    if (calm) return false;
    // The title plate under its name: level and kind of armour (as the boss bar has them).
    const lvl = npc.def.level || 1, bt = BOSS_TYPES[npc.def.armourType];
    this.intro = { npc, t: 0, name: npc.name, level: lvl, plate: bt ? `Level ${lvl} \u00B7 ${bt.name}` : `Level ${lvl}`, roared: false, told: false };
    return true;
  }

  /** Show a region's title card the first time you enter it this session,
   *  unless one showed moments ago (walking along a border: that region gets
   *  its card on a later visit). The first time ever is the grand card, unless
   *  you arrive fighting: then a quick plain one, and the grand card waits for
   *  a calmer visit. The Wilderness keeps its own banner. */
  enterRegion(name, opts = {}) {
    if (!name || name === 'Singapore' || opts.wild) return false;
    if (this._titleLast.has(name)) return false;
    if (this.now - this._titleAt < TITLE_GAP_MS) return false;
    this._titleAt = this.now;
    this._titleLast.set(name, this.now);
    const fighting = !!(opts.fighting ?? this.inFight);
    const grand = !fighting && !this.seenRegions.has(name);
    if (grand) this.seenRegions.add(name);
    this.title = { name, sub: opts.sub || '', line: regionTagline(name), levels: opts.levels || '', t: 0,
      dur: fighting ? TITLE_FIGHT_MS : grand ? TITLE_GRAND_MS : TITLE_CARD_MS, grand, told: false };
    return true;
  }

  /** A boss falls: a short slow-motion and a white flash on top of the hit-stop. */
  bossDown(game) {
    if (game._instantSkill) return;
    game.hitStop = Math.max(game.hitStop, 240);
    this.slowMo = DEATH_SLOWMO_MS;
    this.flash = DEATH_FLASH_MS;
  }

  /** Multiplier for animation time this frame: slow while a boss's death plays out. */
  timeScale() {
    if (this.slowMo <= 0) return 1;
    return 0.35 + 0.65 * ease(1 - this.slowMo / DEATH_SLOWMO_MS);
  }

  /** Once a tick: are we fighting, and has a boss just engaged us? Uses the same
   *  test as the boss bar (within 16 tiles, fighting us or being fought). */
  tick(game) {
    const p = game.player;
    let fighting = !!(p.alive && p.target && p.target.alive);
    this.engagedBoss = null;
    for (const n of game.nearbyNpcs()) {
      if (!n.alive) continue;
      const on = n.target === p || p.target === n || n.combatLatch > 0;
      if (n.target === p) fighting = true;
      if (!this.engagedBoss && n.target === p && (n.def.boss || n.worldBoss)) this.engagedBoss = n;
      if (on && n.def.boss && p.alive && Math.abs(n.x - p.x) <= 16 && Math.abs(n.y - p.y) <= 16) this.bossEngaged(n, calmOf(game));
    }
    this.inFight = fighting;
    if (fighting) this._fightUntil = this.now + FIGHT_ZOOM_HOLD;
  }

  /** Per frame: advance the timers and return the point the camera should
   *  follow (the player, plus the walking lead, pulled toward a boss during its
   *  entrance), setting the camera's push-in on the way. */
  update(game, dt) {
    this.now += dt;
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt);
    if (this.slowMo > 0) this.slowMo = Math.max(0, this.slowMo - dt);
    // Behind the title screen (`held`, main.js) a card waits, so the first
    // region you're greeted in isn't spent where no one can see it.
    const tc = this.held ? null : this.title;
    if (tc && !tc.told) { tc.told = true; game.bus?.emit?.('titleCard', tc); }
    if (tc && (tc.t += dt) >= tc.dur) this.title = null;
    const c = game.player.renderCenter();
    // Lead: where you're heading, from how fast your sprite moved this frame. A
    // jump (teleport, respawn) is not walking, so it resets instead.
    let vx = 0, vy = 0;
    if (this._last && dt > 0) {
      const dx = c.x - this._last.x, dy = c.y - this._last.y;
      if (Math.abs(dx) < TILE * 2 && Math.abs(dy) < TILE * 2) { vx = dx / dt; vy = dy / dt; }
      else { this.lead.x = this.lead.y = 0; this._leadSt.x.v = this._leadSt.y.v = 0; this.phoneFrame = null; }
    }
    this._last = this._last || { x: 0, y: 0 };
    this._last.x = c.x; this._last.y = c.y;
    // Reduce motion: the camera stays on you (no lead ahead, no push-in). In a
    // fight the lead eases back to centre, so your target stays in frame.
    const calm = calmOf(game);
    const lt = leadTarget(vx, vy, { calm, fighting: this.inFight });
    // A thumb reversal should bring the view back through centre quickly.
    // Keep the gentler drift when following a route, in combat or at rest.
    const steering = game.player.stick && !calm && !this.inFight && !this.intro;
    const leadMs = !steering ? 420 : vx * this.lead.x + vy * this.lead.y < 0 ? 165 : 270;
    this.lead.x = smoothDamp(this.lead.x, lt.x, this._leadSt.x, leadMs, dt);
    this.lead.y = smoothDamp(this.lead.y, lt.y, this._leadSt.y, leadMs, dt);
    let fx = c.x + this.lead.x, fy = c.y + this.lead.y;
    let zoom = !calm && (this.inFight || this.now < this._fightUntil) ? FIGHT_ZOOM : 1;
    // A first-ever visit: the camera breathes out a touch while the card shows.
    if (tc && this.title && tc.grand && !calm && !this.inFight) zoom = Math.min(zoom, grandZoom(tc.t, tc.dur));
    const it = this.intro;
    if (it) {
      if (!it.told) { it.told = true; game.bus?.emit?.('bossIntro', it.npc.npcId, it); }
      it.t += dt;
      if (!it.roared && it.t >= BOSS_ROAR_AT) {
        it.roared = true;
        game.addShake(4, 380);
        game.bus.emit('sfx', 'roar');
      }
      if (it.t >= BOSS_INTRO_MS || !it.npc.alive) { this.intro = null; game.bus?.emit?.('bossIntroEnd', it.npc.npcId); }
      else {
        const { pan } = introCurve(it.t);
        const b = it.npc.renderCenter();
        // Halfway to the boss keeps you in shot while it takes the stage.
        fx += (b.x - fx) * 0.5 * pan; fy += (b.y - fy) * 0.5 * pan;
        if (!calm) zoom = Math.max(zoom, 1 + (INTRO_ZOOM - 1) * pan);
      }
    }
    this.focus.x = fx; this.focus.y = fy;
    const cam = game.camera;
    const frameCombat = game.computerControls?.followCombat ??
      (game.deviceProfile?.detected === 'phone' && game.phoneCombatCamera !== false);
    if (frameCombat && !calm && game.player.alive
      && !this.held && !game.story?.scene && !game.photoMode && !game.arenaDuel && !game.pvpScene
      && cam.screenW && cam.screenH && !cam.panX && !cam.panY && (cam.view3d || cam.userZoom === 1)) {
      this.phoneFrame ||= new PhoneFraming();
      zoom = this.phoneFrame.update(game, this, c, zoom, dt);
    } else this.phoneFrame = null;
    // Show a warning early, then make the return to the closer view gradual.
    const zoomMs = this.phoneFrame ? (zoom < this.zoomK ? 240 : 550) : (zoom > this.zoomK ? 450 : 900);
    this.zoomK = smoothDamp(this.zoomK, zoom, this._zoomSt, zoomMs, dt);
    if (Math.abs(this.zoomK - zoom) < 0.0005 && Math.abs(this._zoomSt.v) < 1e-6) this.zoomK = zoom;
    game.camera.setZoomMul(this.zoomK);
    return this.focus;
  }
}

