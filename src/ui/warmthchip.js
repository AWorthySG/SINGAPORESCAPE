// The warmth chip: while you stand in a fire's warmth (game/bonfire.js) a
// small flame tag rides on the end of your life bar, "Warm +12%". The life bar
// is always on screen (the Immersive HUD never fades it, and the Auto card
// where Focus and Rested live is folded away most of the time), so this is
// where it can't be missed. Tapping it explains the warmth in the chat
// (phones have no hover); the same words are its title. It pops once when the
// warmth starts or grows (not with reduced motion: styles/main.css).
// ui.js only creates this; it redraws on game ticks, writing only on a change.

import { onRedraw } from './uifx.js';
import { warmthChip } from '../game/bonfire.js';
import { playIconHTML } from '../render/icons.js';

export class WarmthChip {
  constructor(ui) {
    this.ui = ui;
    this.game = ui.game;
    this.el = null;
    this._sig = '';
    this._pct = 0;
    const draw = () => this.render();
    onRedraw(ui, 'tick', draw);
  }

  /** The chip, made inside the life bar once that exists (null without a page). */
  _chip() {
    if (this.el?.isConnected) return this.el;
    if (typeof document === 'undefined') return null;
    const bar = document.getElementById('hp-bar');
    if (!bar) return null;
    const el = document.createElement('button');
    el.type = 'button';
    el.id = 'warm-chip';
    el.className = 'hidden';
    el.innerHTML = `${playIconHTML('skill-firemaking', 16, 'wc-ic')}<span class="wc-t"></span>`;
    el.addEventListener('click', () => { const c = warmthChip(this.game); if (c) this.game.msg(c.tip, 'system'); });
    el.addEventListener('animationend', () => el.classList.remove('pop'));
    bar.appendChild(el);
    this._sig = '';
    return (this.el = el);
  }

  render() {
    const c = warmthChip(this.game), el = this._chip();
    if (!el) return;
    // The tip's minutes-left changes slowly; the rest only on a change of fire.
    const sig = c ? `${c.label}|${c.tip}` : '';
    if (sig === this._sig) return;
    this._sig = sig;
    el.classList.toggle('hidden', !c);
    if (!c) { this._pct = 0; el.title = ''; return; }
    el.querySelector('.wc-t').textContent = c.label;
    el.title = c.tip;
    el.setAttribute('aria-label', `${c.label} damage from a fire's warmth. Tap for details.`);
    if (c.pct > this._pct) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
    this._pct = c.pct;
  }
}
