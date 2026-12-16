// The Focus bar, the Rested tag and the Grave button (see game/playbalance.js),
// a thin row under the Battle / Gather / Quest pills (#auto-seg). Kept out of
// ui.js, which only creates this. Tapping Focus or Rested explains it in the
// chat (phones have no hover tooltips); the Grave button offers to fetch your
// gravestone's goods for a fee.

import * as Play from '../game/playbalance.js';
import { onRedraw, setAttr, setStyle, setText } from './uifx.js';
import { countdown, focusTimer } from './bonusTimers.js';
import { hudFlag } from './hudflags.js';
import { TICK_MS } from '../config.js';
import { uiIconHTML, playIconHTML } from '../render/icons.js';

export class PlayHud {
  constructor(ui) {
    this.ui = ui;
    this.game = ui.game;
    this.el = null;
    this._sig = '';
    const draw = () => this.render();
    onRedraw(ui, 'tick', draw);
    onRedraw(ui, 'play', draw);
  }

  _panel() {
    if (this.el || typeof document === 'undefined') return this.el;
    const row = document.getElementById('auto-seg');
    if (!row) return null;
    const el = document.createElement('div');
    el.id = 'play-hud';
    el.innerHTML = `<button class="ph-focus" type="button">${playIconHTML('ui-focus', 16)}<span class="ph-label">Focus</span><span class="ph-bar"><i></i><b class="ph-time"></b></span></button>`
      + `<button class="ph-rested hidden" type="button">${playIconHTML('ui-rested', 16)}Rested</button>`
      + `<button class="ph-grave hidden" type="button">${playIconHTML('ui-grave', 16)}<span class="ph-grave-t"></span></button>`;
    el.querySelector('.ph-focus').addEventListener('click', () => this.game.msg(this.focusTip(), 'system'));
    el.querySelector('.ph-rested').addEventListener('click', () => this.game.msg(this.restedTip(), 'system'));
    el.querySelector('.ph-grave').addEventListener('click', () => this.openGrave());
    row.appendChild(el);   // after the pills and the settings gear: the styles wrap it onto its own row
    this.el = el;
    return el;
  }

  focusTip(timer = focusTimer(this.game)) {
    const share = Play.focusShare(this.game);
    return `Focus ${Math.ceil(share * 100)}% · ${timer.label} ${timer.time}. The clock estimates unattended play away from your home parlour. `
      + `Auto Battle and Auto Gather spend Focus. At zero they still run, earning ${Math.round(Play.TIRED_MULT * 100)}% XP and fewer common drops. Rare drops are unaffected. `
      + 'Click, steer or use action keys to refill it faster. Focus also recovers while idle or away.';
  }

  restedTip() {
    const pl = this.game.play;
    return `Rested XP +${Math.round((Play.RESTED_MULT - 1) * 100)}% · ${countdown(pl.rested)} of training left. `
      + 'Only earning XP uses this time. It stacks with Golden Hours and builds while you are away.';
  }

  render() {
    const pl = this.game.play, el = this._panel();
    if (!el || !pl) return;
    const share = Play.focusShare(this.game);
    const timer = focusTimer(this.game);
    const tired = Play.isTired(this.game);
    const g = pl.grave;
    const graveText = g ? `Grave ${Play.fmtMs(g.left * TICK_MS)}` : '';
    const sig = `${Math.ceil(share * 100)}|${tired}|${timer.time}|${timer.label}|${graveText}|${Math.ceil(pl.rested / 1000)}`;
    if (sig === this._sig) return;
    this._sig = sig;
    const f = el.querySelector('.ph-focus');
    setStyle(f.querySelector('i'), 'width', `${(share * 100).toFixed(1)}%`);
    setText(f.querySelector('.ph-time'), timer.time);
    f.classList.toggle('low', share < 0.15);
    f.classList.toggle('tired', tired);
    f.classList.toggle('refilling', timer.refilling);
    setAttr(f, 'title', this.focusTip(timer));
    setAttr(f, 'aria-label', `Focus ${Math.ceil(share * 100)}% · ${timer.label} ${timer.time}`);
    const r = el.querySelector('.ph-rested');
    r.classList.toggle('hidden', !(pl.rested > 0));
    setAttr(r, 'title', pl.rested > 0 ? this.restedTip() : '');
    const gb = el.querySelector('.ph-grave');
    gb.classList.toggle('hidden', !g);
    // The dock and the log step up for the Grave row; Focus drops its label
    // beside either button (hudflags.js, dock.css).
    hudFlag('grave-on', !!g);
    el.classList.toggle('ph-badge-on', pl.rested > 0 || !!g);
    setText(gb.querySelector('.ph-grave-t'), graveText);
    setAttr(gb, 'title', g ? `Your gravestone holds ${Play.graveSummary(g)}. Walk back to it, or tap to have it brought to you for ${Play.graveFee(this.game)} coins.` : '');
  }

  openGrave() {
    const g = this.game.play?.grave;
    if (!g) return;
    const fee = Play.graveFee(this.game);
    this.ui.openModal('Gravestone', (body) => {
      body.innerHTML = '<div class="dialogue"><div class="speaker">Gravedigger</div>'
        + `Your gravestone holds ${Play.graveSummary(g)}. Walk back to it within ${Play.fmtMs(g.left * TICK_MS)} to take it all back for free, `
        + `or I can fetch it for you now for <b>${fee}</b> coins (taken from the gravestone's coins first, then your pack, then your bank). Or teleport straight to it from the Grave button.</div>`;
      const opts = document.createElement('div');
      opts.className = 'dialogue-options';
      const go = document.createElement('div');
      go.className = 'dialogue-option dlg-main';   // the Gravedigger's offer: the mint row
      go.textContent = `Pay ${fee} coins`;
      go.addEventListener('click', () => { this.ui.closeModal(); Play.buyBackGrave(this.game); });
      // Or teleport back to it for free (teleports.js, R).
      const tp = document.createElement('div');
      tp.className = 'dialogue-option';
      tp.innerHTML = `${uiIconHTML('teleport-grave', 20, 'dlg-ic')}Teleport to it (R)`;
      tp.addEventListener('click', () => { this.ui.closeModal(); this.game.teleports?.start('grave'); });
      const no = document.createElement('div');
      no.className = 'dialogue-option';
      no.textContent = 'I\'ll walk back';
      no.addEventListener('click', () => this.ui.closeModal());
      opts.append(go, tp, no);
      body.appendChild(opts);
    });
  }
}
