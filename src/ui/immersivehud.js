// Immersive HUD (Settings > Immersive HUD, on by default): while the hero is
// out walking (a few quiet seconds in: no fight, nothing open, no recent touch
// on the HUD) the secondary HUD fades low so the island fills the screen: the
// quest tracker, log, XP counter and the minimap's auxiliary controls. Life,
// quick slots, Auto, the minimap and the combat controls stay visible. It comes back by itself once the hero
// has stood still for a moment, and at once on a fight, a hit, low life, a
// window or dialogue, a notice, a level-up, quest or rare drop, a touch on the
// HUD or a key press. Short stops and starts don't flicker it: it only fades
// after a little steady walking, and only comes back after a real stop.
//
// All it does is put .hud-calm on #game-root (styles/hud-information.css fades
// the parts with a CSS transition). The check runs on game ticks, never per
// frame. Faded buttons still take taps: the touch wakes the HUD and the button
// does its job as usual.

import { gameNow } from '../core/loop-controller.js';
export const CALM_AFTER_MS = 6000;   // this long quiet before the HUD fades
export const LOW_HP_SHARE = 0.35;     // below this share of life the HUD stays up
export const WALK_HOLD_MS = 1000;     // walking this long before it fades (again)
export const STILL_WAKE_MS = 1500;    // standing still this long brings it back

// Chat lines worth waking the HUD for: a quest started or finished, a
// level-up and the named rare drops. (Not every 'level'-coloured line: those
// include world news such as Golden hours, which would keep it awake.)
const IMPORTANT = /^(?:Quest started\b|Quest complete\b|Congratulations, you just advanced\b|A rare drop! |Signature drop! |Tool drop! |Boss trophy! )/;
export function importantChat({ text } = {}) {
  return typeof text === 'string' && IMPORTANT.test(text);
}

// Keys that walk the hero are playing, not reaching for the HUD (the same as
// dragging the joystick), so they don't wake it.
const MOVE_KEYS = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']);
export function wakesOnKey(key) { return !MOVE_KEYS.has(String(key || '').toLowerCase()); }

/** Whether the HUD may fade at all right now (the timer aside). Pure. */
export function hudCanCalm({ on = true, alive = true, fighting = false, windowOpen = false, lowHp = false } = {}) {
  return !!on && alive && !fighting && !windowOpen && !lowHp;
}

/**
 * Whether it should be faded now. Pure. Allowed, quiet for CALM_AFTER_MS, and
 * the hero walking: a HUD still up fades once they have walked steadily for
 * WALK_HOLD_MS; a faded one stays faded through short stops, until they have
 * stood still for STILL_WAKE_MS. (`walkingFor` / `stillFor` are how long the
 * hero has been walking / standing; left out, it counts as walking.)
 */
export function shouldCalm(state, now, wokeAt, { calm = false, walkingFor = Infinity, stillFor = 0 } = {}) {
  if (!hudCanCalm(state) || now - wokeAt < CALM_AFTER_MS) return false;
  return calm ? stillFor < STILL_WAKE_MS : walkingFor >= WALK_HOLD_MS;
}

const clock = () => (typeof performance !== 'undefined' ? gameNow() : Date.now());

export class ImmersiveHud {
  /** `now` and `root` are for the tests (a fake clock and element). */
  constructor(ui, { now, root } = {}) {
    this.ui = ui;
    this.game = ui.game;
    this.now = now || clock;
    this._root = root || null;
    this.calm = false;
    this.wokeAt = this.now();
    this.walkFrom = null;    // when the hero started walking (null: standing)
    this.stillFrom = this.wokeAt;   // when they stopped (null: walking)
    this._lastTick = null;
    const bus = this.game.bus;
    bus.on('tick', () => this.tick());
    bus.on('hit', (p) => { if (p?.player) this.wake(); });   // taking damage
    bus.on('hp', () => { if (this.calm && this._lowHp()) this.wake(); });
    bus.on('chat', (p) => { if (importantChat(p || {})) this.wake(); });
    for (const ev of ['levelup', 'celebration']) bus.on(ev, () => this.wake());
    if (typeof document !== 'undefined' && document.addEventListener) {
      // Capture, so it runs before the button's own handler: the tap wakes the
      // HUD and still does what it does. Taps on the world or the joystick are
      // playing, not reaching for the HUD.
      document.addEventListener('pointerdown', (e) => {
        const t = e.target;
        if (t?.id === 'game-canvas' || t?.closest?.('#joystick')) return;
        this.wake();
      }, true);
      document.addEventListener('keydown', (e) => { if (wakesOnKey(e.key)) this.wake(); }, true);
      // With a mouse, pointing at a faded button is enough (pointerover fires
      // only on crossing into an element, so it stays cheap).
      document.addEventListener('pointerover', (e) => {
        if (!this.calm || e.pointerType !== 'mouse' || e.target?.id === 'game-canvas') return;
        if (e.target?.closest?.('#game-root')) this.wake();
      }, true);
    }
  }

  root() {
    if (!this._root && typeof document !== 'undefined') this._root = document.getElementById?.('game-root') || null;
    return this._root;
  }

  _lowHp() {
    const g = this.game, max = typeof g.maxHp === 'function' ? g.maxHp() : 0;
    return max > 0 && g.player.hp / max < LOW_HP_SHARE;
  }

  /** Whether the hero is walking: on a step, or with more of a path to go. */
  _walking() {
    const p = this.game.player;
    return !!p && (!!p.moving || p.path?.length > 0);
  }

  /** What decides it, read from the game and the UI. */
  state() {
    const g = this.game, ui = this.ui;
    const fighting = typeof g._inCombat === 'function' ? g._inCombat() : !!g.cine?.inFight;
    // On a phone the menu sheet and the unfolded log are windows too; on a
    // desktop both are always out, so only real windows count there.
    const touch = !!ui._touchLayout?.matches;
    const panel = ui.el?.sidepanel, chat = typeof document !== 'undefined' ? document.getElementById?.('chatbox') : null;
    const sheetOpen = touch && !!panel?.classList && !panel.classList.contains('collapsed');
    const logOpen = touch && !!chat?.classList && !chat.classList.contains('collapsed');
    return {
      on: g.immersiveHud !== false,
      alive: !!g.player?.alive,
      fighting: fighting || !!g.cine?.inFight || g.hazards?.length > 0,
      windowOpen: !!ui.modal || sheetOpen || logOpen || !!ui.phoneField?.reading || !!g.story?.scene,
      lowHp: this._lowHp(),
    };
  }

  /** Bring the HUD back now; it may fade again after CALM_AFTER_MS of quiet. */
  wake() {
    this.wokeAt = this.now();
    if (this.calm) this._set(false);
  }

  tick() {
    const s = this.state(), t = this.now();
    // While something holds the HUD up, the quiet clock starts again.
    if (!hudCanCalm(s)) this.wokeAt = t;
    // Ticks are 0.6s apart: a change seen now happened since the last one, so
    // its clock starts from that tick (on average the holds then come out
    // about right, and are never late by a whole tick).
    const since = this._lastTick ?? t;
    if (this._walking()) { this.walkFrom ??= since; this.stillFrom = null; } else { this.stillFrom ??= since; this.walkFrom = null; }
    this._lastTick = t;
    const want = shouldCalm(s, t, this.wokeAt, {
      calm: this.calm,
      walkingFor: this.walkFrom === null ? 0 : t - this.walkFrom,
      stillFor: this.stillFrom === null ? 0 : t - this.stillFrom,
    });
    if (want !== this.calm) this._set(want);
  }

  _set(calm) {
    this.calm = calm;
    this.root()?.classList?.toggle('hud-calm', calm);
    // The first time it fades, a tip says how to bring it back (tips.js 'calm').
    if (calm) this.game.hudCalmed = true;
  }
}
