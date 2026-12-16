// The Focus bar, the Rested tag and the Grave button (see game/playbalance.js),
// a thin row under the Battle / Gather / Quest pills (#auto-seg). Kept out of
// ui.js, which only creates this. Tapping Focus or Rested explains it in the
// chat (phones have no hover tooltips); the Grave button offers to fetch your
// gravestone's goods for a fee.

import * as Play from '../game/playbalance.js';
import { onRedraw } from './uifx.js';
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
    el.innerHTML = `<button class="ph-focus" type="button">${playIconHTML('ui-focus', 16)}<span class="ph-label">Focus</span><span class="ph-bar"><i></i></span></button>`
      + `<button class="ph-rested hidden" type="button">${playIconHTML('ui-rested', 16)}Rested</button>`
      + `<button class="ph-grave hidden" type="button">${playIconHTML('ui-grave', 16)}<span class="ph-grave-t"></span></button>`;
    el.querySelector('.ph-focus').addEventListener('click', () => this.game.msg(this.focusTip(), 'system'));
    el.querySelector('.ph-rested').addEventListener('click', () => this.game.msg(this.restedTip(), 'system'));
    el.querySelector('.ph-grave').addEventListener('click', () => this.openGrave());
    row.appendChild(el);   // after the pills and the settings gear: the styles wrap it onto its own row
    this.el = el;
    return el;
  }

  focusTip() {
    const share = Play.focusShare(this.game);
    const time = Play.fmtMs(Play.unattendedMs(this.game.play.focus));
    const remaining = share > 0 ? `About ${time} of unattended online play left at full rewards. ` : '';
    return `Focus ${Math.ceil(share * 100)}% · ${remaining}`
      + `Auto Battle and Auto Gather spend Focus. At zero they still run, earning ${Math.round(Play.TIRED_MULT * 100)}% XP and fewer common drops. Rare drops are unaffected. `
      + 'Click, steer or use action keys to refill it faster. Focus also recovers while idle or away.';
  }

  restedTip() {
    const pl = this.game.play;
    return `Rested: +${Math.round((Play.RESTED_MULT - 1) * 100)}% XP on everything for your next ${Play.fmtMs(pl.rested)} of play `
      + '(it stacks with golden hours). Time away from the game builds it, up to 8 hours away.';
  }

  render() {
    const pl = this.game.play, el = this._panel();
    if (!el || !pl) return;
    const share = Play.focusShare(this.game);
    const g = pl.grave;
    const graveText = g ? `Grave ${Play.fmtMs(g.left * TICK_MS)}` : '';
    const sig = `${Math.round(share * 200)}|${pl.tired}|${pl.rested > 0}|${graveText}|${Math.floor(pl.focus / 60000)}|${Math.floor(pl.rested / 60000)}`;
    if (sig === this._sig) return;
    this._sig = sig;
    const f = el.querySelector('.ph-focus');
    f.querySelector('i').style.width = `${(share * 100).toFixed(1)}%`;
    f.classList.toggle('low', share < 0.15);
    f.classList.toggle('tired', !!pl.tired);
    f.title = this.focusTip();
    f.setAttribute('aria-label', `Focus ${Math.ceil(share * 100)}%`);
    const r = el.querySelector('.ph-rested');
    r.classList.toggle('hidden', !(pl.rested > 0));
    r.title = pl.rested > 0 ? this.restedTip() : '';
    const gb = el.querySelector('.ph-grave');
    gb.classList.toggle('hidden', !g);
    // The dock and the log step up for the Grave row; Focus drops its label
    // beside either button (hudflags.js, dock.css).
    hudFlag('grave-on', !!g);
    el.classList.toggle('ph-badge-on', pl.rested > 0 || !!g);
    gb.querySelector('.ph-grave-t').textContent = graveText;
    gb.title = g ? `Your gravestone holds ${Play.graveSummary(g)}. Walk back to it, or tap to have it brought to you for ${Play.graveFee(this.game)} coins.` : '';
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
