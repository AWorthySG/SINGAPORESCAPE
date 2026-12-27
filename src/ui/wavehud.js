// The Endless Gate's screens (see game/waves.js): the gate's "enter?" panel,
// which shows your best wave, a small HUD panel while a run is on (the wave,
// the monument's life, monsters left, the countdown to the next wave, your best
// and a Leave button), and the summary when the monument falls. Kept out of
// ui.js, which only creates this and forwards to it.

import { onRedraw } from './uifx.js';
import { GATE_NAME, BOSS_EVERY, MILESTONE_EVERY, GATE_MODS, GATE_MOD_IDS, GATE_XP, CREST_LEVEL, modEffects, gateCacheRolls, waveLevel } from '../game/waves.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { getItem } from '../data/items.js';
import { playIconHTML } from '../render/icons.js';
import { bodyFlag } from './hudflags.js';

export class WaveHud {
  constructor(ui) {
    this.ui = ui;
    this.game = ui.game;
    this.el = null;
    this._last = '';
    const draw = () => this.render();
    onRedraw(ui, 'tick', draw);
    onRedraw(ui, 'waves', draw);
    this.game.bus.on('gateFallen', (sum) => this.showFallen(sum));
  }

  /** The panel, made on first use and parked in the game root. */
  _panel() {
    if (this.el || typeof document === 'undefined') return this.el;
    const root = document.getElementById('game-root');
    if (!root) return null;
    const el = document.createElement('div');
    el.id = 'wave-hud';
    el.className = 'hidden';
    el.innerHTML = `<div class="wv-title">${GATE_NAME}</div><div class="wv-body"></div>`
      + '<button class="wv-leave" title="Leave the Endless Gate and go back to where you came in">Leave</button>';
    el.querySelector('.wv-leave').addEventListener('click', () => this.game.waves.leave());
    root.appendChild(el);
    this.el = el;
    return el;
  }

  render() {
    const w = this.game.waves, el = this._panel();
    if (!el) return;
    // In landscape the gate occupies the gap between the two thumbs.
    if (this.ui.phoneField?.active && !!w?.active !== !!this._last) this.ui.refitTouchLayout?.();
    // body.wave-on: the rows under the panel step down for it (hudflags.js).
    if (!w?.active) { el.classList.add('hidden'); bodyFlag('wave-on', false); this._last = ''; return; }
    el.classList.remove('hidden');
    bodyFlag('wave-on', true);
    const cd = w.countdown();
    const next = w.wave + 1;
    const bossWave = w.wave > 0 && w.wave % BOSS_EVERY === 0;
    const nextLabel = next % MILESTONE_EVERY === 0 ? 'Milestone' : next % BOSS_EVERY === 0 ? 'Boss wave' : `Wave ${next}`;
    const tag = w.wave % MILESTONE_EVERY === 0 ? 'Milestone' : 'Boss';
    const rows = [
      this._shrineHTML(w),
      cd ? `<div class="wv-status"><span class="wv-next">${nextLabel} in <b>${cd}s</b></span></div>`
        : `<div class="wv-status"><span class="wv-wave">Wave <b>${w.wave || 1}</b>${bossWave ? ` <span class="wv-tag">${tag}</span>` : ''}</span>`
          + `<span class="wv-left"><b>${w.left()}</b> left${w.level ? ` <span class="wv-dim">(level ${w.level})</span>` : ''}</span></div>`,
      !cd ? this._threatHTML(w) : '',
      !cd && w.leader && w.mobs.some((m) => m.alive && (m.champion || m.def.boss)) ? `<div class="wv-lead">Led by <b>${w.leader}</b></div>` : '',
      `<div class="wv-best">Best: wave <b>${w.best || 0}</b>${w.classBest() ? ` · class <b>${w.classBest()}</b>` : ''}</div>`,
      w.runMods?.length ? `<div class="wv-mods">${w.runMods.map((id) => GATE_MODS[id].name).join(' · ')}</div>` : '',
    ];
    const html = rows.join('');
    if (html !== this._last) { el.querySelector('.wv-body').innerHTML = html; this._last = html; }
  }

  /** The gate: what lies beyond, your best wave, and Enter. */
  openGate() {
    const g = this.game, w = g.waves;
    const lvl = g.fightLevel();
    const fx = modEffects(w.mods);
    this.ui.openModal(GATE_NAME, (body) => {
      if (!w.active && g.player.alive) g.bus.emit('warm-portal', w.arena.start);
      body.innerHTML = `<div class="feature-intro">${playIconHTML('ui-endless-gate', 70, 'feature-intro-art')}`
        + `<div class="feature-intro-copy">Your best: <b>${w.best ? `wave ${w.best}` : 'not yet tried'}</b>`
        + ` &middot; as ${CLASS_BY_ID[g.jobClass]?.name || 'your class'}: <b>${w.classBest() ? `wave ${w.classBest()}` : 'not yet tried'}</b>`
        + `<div>Wave 1 for you: level ${waveLevel(1, lvl)} monsters</div></div></div>`
        + '<div class="dialogue"><b>Defend the A-Worthy Monument.</b> Attack monsters as they advance down the lanes. The run ends if they destroy it. '
        + 'If you fall, you revive beside it. You keep all your rewards.</div>'
        + `<div class="wv-summary"><div class="wv-modhead">${GATE_XP * fx.xp}× combat XP · ${fx.loot}× guaranteed rewards</div><ul>`
        + `<li>Every ${BOSS_EVERY}th wave brings a boss, a chest and ${gateCacheRolls(BOSS_EVERY) + fx.rolls} cache ${fx.rolls ? 'prizes' : 'prize'}.</li>`
        + `<li>Every ${MILESTONE_EVERY}th wave brings a tougher boss with more guards, a larger chest and ${gateCacheRolls(MILESTONE_EVERY) + fx.rolls} cache prizes.</li>`
        + `<li>Clear a level ${CREST_LEVEL.toLocaleString('en-GB')}+ boss wave for ${fx.loot} A-Worthy ${fx.loot === 1 ? 'crest' : 'crests'} or ${2 * fx.loot} on milestones.</li></ul></div>`
        + this._modsHTML(w);
      for (const b of body.querySelectorAll('.wv-mod')) b.addEventListener('click', () => { w.toggleMod(b.dataset.mod); this.openGate(); });
      const opts = document.createElement('div');
      opts.className = 'dialogue-options';
      const go = document.createElement('div');
      go.className = 'dialogue-option';
      go.textContent = 'Enter the Endless Gate';
      go.addEventListener('click', () => { this.ui.closeModal(); w.enter(); });
      const no = document.createElement('div');
      no.className = 'dialogue-option';
      no.textContent = 'Not now';
      no.addEventListener('click', () => this.ui.closeModal());
      opts.append(go, no);
      body.appendChild(opts);
    });
    this.ui.modal.kind = 'waveGate';
  }

  /** The monument's life and its current hit state. */
  _shrineHTML(w) {
    const pct = w.shrinePct(), hit = this.game.tickCount - (w.shrine.hitAt ?? -99) <= 1;
    return `<div class="wv-shrine${pct <= 25 ? ' low' : ''}${hit ? ' hit' : ''}">`
      + `<span class="wv-label"><span class="wv-defend">Defend the </span>Monument</span><b>${pct}%</b>`
      + `<span class="wv-sbar" role="progressbar" aria-label="Monument life" aria-valuenow="${pct}"><i style="width:${pct}%"></i></span></div>`;
  }

  /** Enemies already approaching the monument, separate from the wave's reserve. */
  _threatHTML(w) {
    let attackers = 0, advancing = 0;
    for (const mob of w.mobs) {
      if (!mob.alive || mob.target) continue;
      if (w.besieging(mob)) attackers++;
      else advancing++;
    }
    if (!attackers && !advancing) return '';
    const approach = advancing ? `<b>${advancing}</b> advancing` : '';
    return attackers
      ? `<div class="wv-threat at-monument"><b>${attackers}</b> at the monument${approach ? ` <span class="wv-approach">· ${approach}</span>` : ''}</div>`
      : `<div class="wv-threat">${approach}</div>`;
  }

  /** The monument has fallen: the run's summary (waves, kills, what it paid). */
  showFallen(sum) {
    if (!sum || typeof document === 'undefined') return;
    const names = { coins: 'coins' };
    const got = sum.got.length ? sum.got.map(([id, q]) => `<li>${q.toLocaleString('en-GB')} ${names[id] || getItem(id).name}</li>`).join('') : '<li>Nothing this time.</li>';
    this.ui.openModal('The monument has fallen', (body) => {
      body.innerHTML = `<div class="dialogue"><div class="speaker">${GATE_NAME}</div>`
        + `The A-Worthy Monument fell at wave <b>${sum.wave}</b>. You cleared ${sum.cleared} wave${sum.cleared === 1 ? '' : 's'}`
        + `, beat ${sum.kills} monster${sum.kills === 1 ? '' : 's'}${sum.deaths ? ` and fell ${sum.deaths} time${sum.deaths === 1 ? '' : 's'}` : ''}. You keep everything you earned.</div>`
        + `<div class="modal-hint">${sum.record ? '<b>A new best!</b> ' : ''}Best: <b>wave ${sum.best}</b>${sum.classBest ? ` &middot; as this class: <b>wave ${sum.classBest}</b>` : ''}</div>`
        + `<div class="wv-summary"><div class="wv-modhead">Rewards this run</div><ul>${got}</ul></div>`;
      const opts = document.createElement('div');
      opts.className = 'dialogue-options';
      const ok = document.createElement('div');
      ok.className = 'dialogue-option';
      ok.textContent = 'Back to Kampong Glam';
      ok.addEventListener('click', () => this.ui.closeModal());
      opts.append(ok);
      body.appendChild(opts);
    });
    this.ui.modal.kind = 'gateFallen';
  }

  /** The modifier toggles: pick any to stack their risk and reward. */
  _modsHTML(w) {
    return '<div class="wv-modlist"><div class="wv-modhead">Modifiers <small>(stack: more risk, more reward)</small></div>'
      + GATE_MOD_IDS.map((id) => { const m = GATE_MODS[id], on = w.mods.has(id);
        return `<button class="wv-mod${on ? ' on' : ''}" data-mod="${id}" aria-pressed="${on}"><b>${on ? '&#10003; ' : ''}${m.name}</b>`
          + `<span class="wv-risk">${m.risk}</span><span class="wv-reward">${m.reward}</span></button>`; }).join('') + '</div>';
  }
}
