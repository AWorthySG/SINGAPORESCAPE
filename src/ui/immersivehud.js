// Immersive HUD (Settings > Immersive HUD, on by default): a few seconds into
// quiet exploring (no fight, nothing open, no recent touch on the HUD) the
// secondary HUD fades low so the island fills the screen: the quest tracker,
// quick bar, log, XP counter, the minimap's buttons, the Auto and ability
// buttons. The life bar, joystick, Attack / Talk buttons, the minimap itself
// and the boss bar stay. It comes back at once on a fight, a hit, low life, a
// window, a level-up, quest or rare drop, a touch on the HUD or a key press.
//
// All it does is put .hud-calm on #game-root (styles/hud-information.css fades
// the parts with a CSS transition). The check runs on game ticks, never per
// frame. Faded buttons still take taps: the touch wakes the HUD and the button
// does its job as usual.

export const CALM_AFTER_MS = 6000;   // this long quiet before the HUD fades
export const LOW_HP_SHARE = 0.35;     // below this share of life the HUD stays up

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

/** Whether it should be faded now: allowed, and quiet for CALM_AFTER_MS. Pure. */
export function shouldCalm(state, now, wokeAt) {
  return hudCanCalm(state) && now - wokeAt >= CALM_AFTER_MS;
}

const clock = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

export class ImmersiveHud {
  /** `now` and `root` are for the tests (a fake clock and element). */
  constructor(ui, { now, root } = {}) {
    this.ui = ui;
    this.game = ui.game;
    this.now = now || clock;
    this._root = root || null;
    this.calm = false;
    this.wokeAt = this.now();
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
      windowOpen: !!ui.modal || sheetOpen || logOpen || !!g.story?.scene,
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
    const want = shouldCalm(s, t, this.wokeAt);
    if (want !== this.calm) this._set(want);
  }

  _set(calm) {
    this.calm = calm;
    this.root()?.classList?.toggle('hud-calm', calm);
    // The first time it fades, a tip says how to bring it back (tips.js 'calm').
    if (calm) this.game.hudCalmed = true;
  }
}
