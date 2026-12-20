// Short vibrations on the moments that matter (phones only): a light tick on a
// crit you land, a firmer pulse when a big hit lands on you, a double pulse
// when a champion or boss falls, a little celebration on a level-up or a
// finished quest, and a heavy thump when a boss's slam or signature move
// lands. Settings > Vibration turns it off.
//
// navigator.vibrate is missing on iPhones (Safari has never had it), on most
// desktops and in the headless tests: everything here quietly does nothing then.

// Patterns are on/off milliseconds, as navigator.vibrate takes them.
export const HAPTIC_PATTERNS = {
  tap: 7,                            // a deliberate touch on a game control
  combo: [12, 28, 20],               // a manual finisher met its bonus condition
  treasure: [15, 40, 28],           // a rare drop
  press: 12,                          // a press-and-hold opened an item's card
  crit: 10,                           // a light tick: your crit
  hurt: 30,                           // a firmer pulse: a big hit on you
  kill: [30, 70, 30],                 // a double pulse: a champion or boss falls
  levelup: [20, 60, 20, 60, 70],      // a little celebration
  quest: [40, 70, 40, 70, 110],       // a bigger one for a finished quest
  slam: [80],                         // a heavy thump: a boss slam or signature move
};

// How much each one matters. A stronger buzz may cut in on a weaker one (a
// signature move's thump straight after the "big hit" pulse it also caused);
// one as strong or weaker waits its turn.
export const HAPTIC_STRENGTH = { tap: 1, combo: 2, treasure: 3, press: 1, crit: 1, hurt: 2, kill: 3, levelup: 3, quest: 3, slam: 4 };

export const HAPTIC_GAP_MS = 250;   // no more than one buzz in this long
export const BIG_HIT_SHARE = 0.2;   // a hit this share of your max life is "big"

const clock = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** The navigator to buzz, or null where it can't (iPhone Safari, headless). */
export function vibrator(nav = typeof navigator !== 'undefined' ? navigator : null) {
  return nav && typeof nav.vibrate === 'function' ? nav : null;
}

/** Which pattern (if any) a bus event calls for. Pure, so the tests can ask. */
export function hapticFor(event, payload, game) {
  switch (event) {
    case 'hit': {
      const p = payload || {};
      if (p.player) return p.dmg >= BIG_HIT_SHARE * Math.max(1, p.maxHp || 1) ? 'hurt' : null;
      return p.critX > 0 ? 'crit' : null;
    }
    case 'kill': return payload && (payload.boss || payload.champion) ? 'kill' : null;
    case 'levelup': return 'levelup';
    case 'comboBoost': return 'combo';
    case 'chat': return payload && typeof payload.text === 'string' && /^Quest complete\b/.test(payload.text) ? 'quest' : null;
    // A telegraphed heavy blow, a boss's slam or its signature move landing on you.
    case 'sfx':
      if (payload === 'droprare' || payload === 'dropepic') return 'treasure';
      return payload === 'hurt:heavy' ? 'slam' : null;
    default: return null;
  }
}

export class Haptics {
  /** `nav` and `now` are for the tests (a fake navigator and clock). */
  constructor(game, { nav, now } = {}) {
    this.game = game;
    this.nav = nav === undefined ? vibrator() : vibrator(nav);
    this.now = now || clock;
    this._last = -Infinity;
    this._lastStrength = 0;
  }

  get supported() { return !!this.nav; }

  /** Buzz a named pattern if allowed now; true when it did. */
  play(kind) {
    const g = this.game, pattern = HAPTIC_PATTERNS[kind];
    if (!pattern || !this.nav || g.vibration === false || g.backgroundProgress) return false;
    const strength = HAPTIC_STRENGTH[kind] || 1;
    // Auto battle lands crits all the time: only the big moments buzz then.
    if (strength <= 1 && g.autoBattle && kind !== 'tap') return false;
    if (globalThis.document?.hidden) return false;
    const t = this.now();
    // A long auto-battle can have many rare rolls. Keep each alert distinct.
    if (kind === 'treasure' && t - (this._treasureAt ?? -Infinity) < 2200) return false;
    if (t - this._last < HAPTIC_GAP_MS && strength <= this._lastStrength) return false;
    try { this.nav.vibrate(pattern); } catch { return false; }
    if (kind === 'treasure') this._treasureAt = t;
    this._last = t;
    this._lastStrength = strength;
    return true;
  }

  /** Listen on the game's bus for the moments above. */
  attach(bus = this.game.bus) {
    if (this.nav && typeof document !== 'undefined') {
      document.getElementById('game-root')?.addEventListener('pointerdown', event => {
        if (event.pointerType !== 'touch' || event.button !== 0) return;
        const button = event.target?.closest?.('#attack-btn, #interact-btn, #target-btn, #step-btn, .ability-btn, .tc-actions button, .tab-btn, #quickbar button');
        if (button && !button.disabled && button.getAttribute('aria-disabled') !== 'true') this.play('tap');
      }, { capture: true, passive: true });
    }
    for (const ev of ['hit', 'kill', 'levelup', 'chat', 'sfx', 'comboBoost']) {
      bus.on(ev, (p) => { if (!this.nav) return; const k = hapticFor(ev, p, this.game); if (k) this.play(k); });
    }
    return this;
  }
}
