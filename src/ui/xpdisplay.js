// The XP display, tucked under the minimap (it replaces the stack of floating
// pills that used to rise over the top of the screen):
//  - Combined (the default): one running "+1,240 XP" that counts up while you
//    keep gaining, with the small icons of the skills that gained; it fades
//    after XP_IDLE_MS without a gain.
//  - Per skill: one compact pill per skill, merging quick gains (the old
//    behaviour, smaller and out of the way).
//  - Off: level-up notices still appear in the shared lane.
// Beside it, a progress ring round the icon of the skill trained last; hover
// it (desktop) or tap it (touch) for level, XP to next and a rolling XP/hour.
// Level-ups pulse that ring gold. Text notices share the HUD notice lane.
//
// The bookkeeping is in game/xptrack.js (tested headlessly). DOM work happens
// at most once a frame however many XP events a tick brings, and nothing runs
// per frame while idle.
import { clearGameTimer, gameNow, setGameTimeout } from '../core/loop-controller.js';
import { XpTracker, XP_IDLE_MS, xpDisplayMode } from '../game/xptrack.js';
import { skillProgress, skillXpToNext, maxLevelFor, skillLevelForXp } from '../data/xp.js';
import { SKILLS } from '../data/skills.js';
import { hudSkillIcon } from '../render/icons.js';
import { hudNumber } from '../core/utils.js';
import { setAttr, setText } from './uifx.js';
import { sheetBounds } from './noticelane.js';

const RING_C = 2 * Math.PI * 15;       // the ring's circumference (r = 15 in a 36 box)
const RING_LINGER_MS = 60 * 1000;      // the ring stays (dimmed) this long after the last gain
const PILL_MERGE_MS = 800;
const PILL_LIFE_MS = 2300;
const PILL_LIMIT = 4;
const XP_GROUP_MS = 1200;
const skillName = (id) => SKILLS.find((s) => s.id === id)?.name || id;
const fmtXp = (n) => (n < 1e6 ? Math.round(n).toLocaleString('en-GB') : hudNumber(n));

export class XpDisplay {
  constructor(ui) {
    this.ui = ui;
    this.game = ui.game;
    this.track = new XpTracker();
    this.el = null;
    this._dirty = false;
    this._skillsSig = '';
    this._ringSkill = null;
    this._pills = [];
    this._pillPool = [];
    this._combatGains = new Map();
  }

  _now() { return typeof performance !== 'undefined' ? gameNow() : Date.now(); }

  // XP can accrue while the animation clock is paused. Bucket those gains
  // by simulated time so a long session doesn't look like a single hit.
  _progressTime() { return this.game.playMs ?? this._now(); }

  _root() {
    if (this.el || typeof document === 'undefined') return this.el;
    const host = document.getElementById('minimap-dock') || document.getElementById('minimap-panel');
    if (!host) return null;
    const el = document.createElement('div');
    el.id = 'xp-hud';
    el.className = 'idle no-ring';
    el.innerHTML = '<div class="xph-row"><div class="xph-count"><span class="xph-skills"></span><span class="xph-amt"></span></div>'
      + '<button class="xph-ring" type="button" aria-label="Skill progress" aria-controls="xph-tip" aria-expanded="false">'
      + `<svg viewBox="0 0 36 36" aria-hidden="true"><circle class="bg" cx="18" cy="18" r="15"/><circle class="fg" cx="18" cy="18" r="15" stroke-dasharray="${RING_C.toFixed(2)}" stroke-dashoffset="${RING_C.toFixed(2)}"/></svg>`
      + '<span class="xph-ic"></span></button></div>'
      + '<div id="xph-tip" class="xph-tip hidden"></div><div class="xph-pills"></div>';
    host.appendChild(el);
    const ring = el.querySelector('.xph-ring');
    const tip = el.querySelector('.xph-tip');
    ring.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') this._setTip(true); });
    ring.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !ring.matches(':focus-visible')) this.closeTip(); });
    ring.addEventListener('focus', () => { if (ring.matches(':focus-visible')) this._setTip(true); });
    ring.addEventListener('blur', () => this.closeTip());
    ring.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this._tipOpen) { e.stopPropagation(); this.closeTip(); }
    });
    ring.addEventListener('pointerdown', (e) => { this._tapType = e.pointerType; });
    ring.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.detail && this._tapType === 'mouse') return;
      this._setTip(!this._tipOpen);
      if (this._tipOpen && e.detail) this._tipTimer = setGameTimeout(() => this.closeTip(), 5000);
    });
    document.addEventListener('pointerdown', (e) => { if (!el.contains(e.target)) this.closeTip(); }, true);
    window.addEventListener('resize', () => this.closeTip());
    this.parts = {
      amt: el.querySelector('.xph-amt'), skills: el.querySelector('.xph-skills'),
      ring, fg: el.querySelector('.xph-ring .fg'), ic: el.querySelector('.xph-ic'), tip,
      pills: el.querySelector('.xph-pills'),
    };
    this.el = el;
    return el;
  }

  _setTip(on) {
    if (!this.el) return;
    on = on && !this.ui.modal;
    if (on === !!this._tipOpen) return;
    this._tipOpen = on;
    this.parts.ring.setAttribute('aria-expanded', String(on));
    this.parts.tip.classList.toggle('hidden', !on);
    this.el.classList.toggle('tip-open', on);
    clearGameTimer(this._tipTimer);
    if (!on) return;
    this._renderTip();
    const panel = this.ui.el?.sidepanel;
    if (panel && !panel.classList.contains('collapsed')) {
      const card = this.parts.tip.getBoundingClientRect(), sheet = sheetBounds(panel);
      if (card.left < sheet.right && card.right > sheet.left && card.top < sheet.bottom && card.bottom > sheet.top) this.closeTip();
    }
  }

  closeTip() { this._setTip(false); }

  /** The bus's 'xp' event: { skill, amount, total }. */
  onXp({ skill, amount }) {
    this.track.add(skill, amount, this._progressTime());
    const mode = xpDisplayMode(this.game);
    if (mode === 'off' || (!this.game.backgroundProgress && !this._root())) return;
    const combat = this.ui._combatHud;
    if (mode === 'skill') this._combatGains.set(skill, (this._combatGains.get(skill) || 0) + amount);
    this._dirty = true;
    this.ui._soon('xp-hud', () => this._flush(), combat || mode === 'combined' ? XP_GROUP_MS : 0);
  }

  /** Redraw after a burst of gains (once a frame at most). */
  _flush() {
    if (!this._dirty) return;
    this._dirty = false;
    const now = this._now();
    const mode = xpDisplayMode(this.game);
    if (mode === 'off' || !this._root()) return;
    const el = this.el, P = this.parts, run = this.track.run;
    el.classList.toggle('per-skill', mode === 'skill');
    el.classList.remove('idle', 'no-ring', 'ring-only');
    if (mode === 'skill') for (const [skill, amount] of this._combatGains) this._pill(skill, amount, now);
    this._combatGains.clear();
    if (mode === 'combined' && run) {
      const skills = [...run.skills].sort();
      const sig = skills.join(',');
      if (sig !== this._skillsSig) {
        this._skillsSig = sig;
        P.skills.innerHTML = skills.map((s) => hudSkillIcon(s, 16)).join('');
      }
      setText(P.amt, `+${fmtXp(run.total)} XP`);
    }
    this._renderRing();
    if (this._tipOpen) this._renderTip();
    clearGameTimer(this._idleTimer);
    clearGameTimer(this._ringTimer);
    this._idleTimer = setGameTimeout(() => el.classList.add('ring-only'), XP_IDLE_MS);
    this._ringTimer = setGameTimeout(() => { if (!this._tipOpen) el.classList.add('idle', 'no-ring'); }, RING_LINGER_MS);
  }

  _renderRing(force = false) {
    const skill = this.track.last;
    if (!skill || !this.parts) return;
    const P = this.parts;
    if (skill !== this._ringSkill || force) {
      this._ringSkill = skill;
      const icon = hudSkillIcon(skill, 18);
      if (icon !== this._ringIcon) { this._ringIcon = icon; P.ic.innerHTML = icon; }   // (a level-up redraws the ring, not the same icon)
      setAttr(P.ring, 'aria-label', `${skillName(skill)} progress`);
    }
    const k = skillProgress(this.game.skills, skill);
    setAttr(P.fg, 'stroke-dashoffset', (RING_C * (1 - k)).toFixed(2));
  }

  _renderTip() {
    const skill = this.track.last;
    if (!skill || !this.parts) return;
    const xp = this.game.skills?.xp?.[skill] ?? 0;
    const cap = maxLevelFor(skill);
    const lvl = skillLevelForXp(this.game.skills, skill, xp);
    const left = skillXpToNext(this.game.skills, skill);
    const rate = this.track.ratePerHour(skill, this._progressTime());
    const bonus = this.game.xpBreakdown?.();
    this.parts.tip.innerHTML = `<b>${skillName(skill)}</b> level ${lvl}`
      + (lvl < cap ? `<br>${fmtXp(Math.ceil(left))} XP to ${lvl + 1}` : '<br>Maxed')
      + `<br>${rate ? hudNumber(rate) : '—'} XP/h`
      + (bonus?.total > 1.001 ? `<br>Combat XP bonus ×${bonus.total.toFixed(2)}` : '');
  }

  /** Per skill mode: one small pill per skill; quick gains merge into it. */
  _pill(skill, amount, now) {
    const live = this._pills.findLast((pill) => pill.skill === skill);
    if (live && now - live.t < PILL_MERGE_MS && live.until > now) {
      live.total += amount; live.t = now;
      setText(live.amount, `+${fmtXp(live.total)}`);
      return;
    }
    let pill = this._pillPool.pop();
    if (!pill) {
      const el = document.createElement('div');
      el.className = 'xph-pill';
      el.innerHTML = '<span class="xp-ic"></span><span class="xp-amt"></span>';
      pill = { el, icon: el.firstElementChild, amount: el.lastElementChild };
    }
    if (pill.skill !== skill) pill.icon.innerHTML = hudSkillIcon(skill, 14);
    Object.assign(pill, { skill, total: amount, t: now, until: now + PILL_LIFE_MS });
    setText(pill.amount, `+${fmtXp(amount)}`);
    if (this._pills.length >= PILL_LIMIT) this._recyclePill();
    this._pills.push(pill);
    this.parts.pills.appendChild(pill.el);
    this._schedulePillExpiry(now);
  }

  _recyclePill() {
    const pill = this._pills.shift();
    pill.el.remove();
    this._pillPool.push(pill);
  }

  _schedulePillExpiry(now) {
    if (this._pillTimer || !this._pills.length) return;
    this._pillTimer = setGameTimeout(() => {
      this._pillTimer = null;
      const at = this._now();
      while (this._pills.length && this._pills[0].until <= at) this._recyclePill();
      this._schedulePillExpiry(at);
    }, Math.max(0, this._pills[0].until - now));
  }

  /** A level-up (gathered by ui.js): a gold pulse on the last skill's ring. */
  levelUp(skill) {
    if (xpDisplayMode(this.game) === 'off') return;
    if (!this._root()) return;
    this.track.last = skill;
    this._renderRing(true);
    if (this._tipOpen) this._renderTip();
    const el = this.el;
    el.classList.remove('idle', 'no-ring');
    if (!this.track.active(this._progressTime())) el.classList.add('ring-only');
    const r = this.parts.ring;
    // Reduce motion and low graphics: the ring just glows gold, no pulse.
    const cls = this.game.reduceMotion || this.game.lowFx ? 'lvl-still' : 'lvl';
    // Pulse again from the start. Only a ring still glowing from the last
    // level-up needs restarting; a fresh one just takes the class (reading the
    // layout back to restart it laid out the whole HUD mid-script, see bump).
    if (r.classList.contains('lvl') || r.classList.contains('lvl-still')) {
      const live = r.getAnimations?.().filter((a) => a.animationName === 'xphLvl') || [];
      if (cls === 'lvl' && r.classList.contains('lvl') && live.length) live.forEach((a) => { a.currentTime = 0; });
      else { r.classList.remove('lvl', 'lvl-still'); void r.offsetWidth; r.classList.add(cls); }
    } else r.classList.add(cls);
    clearGameTimer(this._lvlTimer);
    this._lvlTimer = setGameTimeout(() => r.classList.remove('lvl', 'lvl-still'), 1600);
    clearGameTimer(this._ringTimer);
    this._ringTimer = setGameTimeout(() => { if (!this._tipOpen) el.classList.add('idle', 'no-ring'); }, RING_LINGER_MS);
  }

  /** Settings changed the mode: tidy away what the new one doesn't show. */
  refresh() {
    if (!this.el) return;
    const mode = xpDisplayMode(this.game);
    this._combatGains.clear();
    this.el.classList.toggle('per-skill', mode === 'skill');
    if (mode === 'off') { this.closeTip(); this.el.classList.add('idle', 'no-ring'); }
    if (mode !== 'skill') {
      clearGameTimer(this._pillTimer);
      this._pillTimer = null;
      while (this._pills.length) this._recyclePill();
    }
  }
}
