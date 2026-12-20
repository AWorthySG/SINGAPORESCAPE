// "Auto-use skills": the switches that say which active skills Auto Battle
// may press for you (game/autoSkillPrefs.js). They live in the Auto Battle
// settings window, and each skill button carries a small "A" badge that a
// long-press (touch) or right-click (mouse) flips. Presses of your own are
// never affected.
import { abilityIconHTML } from '../render/icons.js';
import { allowAllAutoSkills, autoSkillAllowed, autoSkillChoices, autoSkillSwitchable, setAutoSkillAllowed } from '../game/autoSkillPrefs.js';
import { comboSkillsOff } from '../game/autoCombo.js';
import { selectedPath } from '../game/awakenings.js';
import { skillCost } from '../game/skillTiming.js';

const HOLD_MS = 550;   // a still press this long flips the switch instead of using the skill
const esc = (text) => String(text ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function flip(ui, ab, on = !autoSkillAllowed(ui.game, ab)) {
  const g = ui.game;
  setAutoSkillAllowed(g, ab.id, on);
  g.saveSoon = true;
  paintAutoSkillBadges(ui);
  return on;
}

/** The badge on each skill button: lit when Auto Battle may use the skill. */
export function paintAutoSkillBadges(ui) {
  const g = ui.game, master = g.autoCfg?.abilities !== false;
  for (const ab of g.currentAbilities()) {
    const btn = ui._abilityBtns?.[ab.id];
    const badge = btn?.querySelector('.ab-auto');
    if (!badge) continue;
    const on = autoSkillAllowed(g, ab);
    btn.classList.toggle('auto-off', !on || !master);
    badge.title = !master ? 'Auto Battle skills are off (Auto Battle settings)'
      : on ? 'Auto Battle may use this skill. Hold or right-click to stop it.' : 'Auto Battle leaves this skill to you. Hold or right-click to allow it.';
  }
}

/** One line for the skill's hover card. */
export function autoSkillTip(game, ab) {
  if (!autoSkillSwitchable(ab)) return '';
  return `<br><i>Auto Battle: ${autoSkillAllowed(game, ab) ? 'may use it' : 'leaves it to you'} · hold or right-click to change</i>`;
}

/** Long-press (touch, pen) or right-click (mouse) on a skill button flips its
 *  switch. A held press that flips sets `btn._autoHeld`, so the button's own
 *  pointerup (Game.useSkillAt) leaves the skill unused. Moving starts an aim
 *  instead, so it cancels the hold. */
export function bindAutoSkillToggle(ui, btn, ab) {
  if (!autoSkillSwitchable(ab)) return;
  let timer = null, from = null, lastTouch = 0;
  const stop = () => { clearTimeout(timer); timer = null; };
  const announce = (on) => ui.game.msg(`Auto Battle ${on ? 'may use' : 'will leave you'} ${ab.name}${on ? '.' : ' to press yourself.'}`, 'system');
  btn.addEventListener('pointerdown', (e) => {
    if (from) return;
    btn._autoHeld = false;
    if (e.pointerType === 'mouse') return;
    lastTouch = Date.now();
    from = { id: e.pointerId, x: e.clientX, y: e.clientY };
    stop();
    timer = setTimeout(() => {
      timer = null;
      btn._autoHeld = true;
      announce(flip(ui, ab));
      try { navigator.vibrate?.(15); } catch { /* not supported */ }
    }, HOLD_MS);
  });
  btn.addEventListener('pointermove', (e) => {
    if (timer && from && from.id === e.pointerId && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 10) stop();
  });
  const endHold = e => {
    if (from && from.id === e.pointerId) { stop(); from = null; }
  };
  btn.addEventListener('pointerup', endHold);
  btn.addEventListener('pointercancel', endHold);
  btn.addEventListener('lostpointercapture', endHold);
  btn.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    // A long-press on a phone also raises contextmenu: the timer handles it.
    if (Date.now() - lastTouch < 1500) return;
    announce(flip(ui, ab));
  });
}

/** The "Auto-use skills" section of the Auto Battle settings window. */
export function mountAutoSkills(ui, body, rerender) {
  const g = ui.game;
  const choices = autoSkillChoices(g);
  if (!choices.length) return;
  const master = g.autoCfg?.abilities !== false;
  const wrap = document.createElement('section');
  wrap.className = 'auto-skills' + (master ? '' : ' master-off');
  const offCount = choices.filter((ab) => !autoSkillAllowed(g, ab)).length;
  wrap.innerHTML = `<div class="ask-head"><div><b>Auto-use skills</b><span>${master
    ? 'Switch off any skill you want to press yourself. Your own presses always work.'
    : 'Skills are set to “Leave them to me” above, so Auto Battle uses none of these.'}</span></div>`
    + `<button type="button" class="ask-all"${offCount ? '' : ' disabled'}>All on</button></div>`;
  const off = comboSkillsOff(g);
  if (off.length && master) {
    const path = selectedPath(g);
    const note = document.createElement('p');
    note.className = 'ask-note';
    note.textContent = `Your specialisation combo (${path.name}) needs ${off.map((ab) => ab.name).join(' and ')}. Auto Battle won’t finish it while ${off.length > 1 ? 'they are' : 'it is'} off.`;
    wrap.appendChild(note);
  }
  const list = document.createElement('div');
  list.className = 'ask-list';
  for (const ab of choices) {
    const on = autoSkillAllowed(g, ab);
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'ask-row' + (on ? ' on' : '');
    row.setAttribute('role', 'switch');
    row.setAttribute('aria-checked', String(on));
    row.dataset.ability = ab.id;
    const sp = skillCost(ab);
    const locked = !g.abilityUnlocked(ab);
    row.innerHTML = `<span class="ask-icon" aria-hidden="true">${abilityIconHTML(ab.id, 30)}</span>`
      + `<span class="ask-text"><b>${esc(ab.name)}</b><small><kbd>${esc(ab.key)}</kbd>${sp ? ` · ${sp} SP` : ' · free'}${locked ? ` · unlocks at combat level ${ab.unlock}` : ''}</small></span>`
      + '<span class="ab-switch" aria-hidden="true"><i></i></span>';
    row.addEventListener('click', () => { flip(ui, ab); rerender(); });
    list.appendChild(row);
  }
  wrap.appendChild(list);
  wrap.querySelector('.ask-all').addEventListener('click', () => {
    allowAllAutoSkills(g);
    g.saveSoon = true;
    paintAutoSkillBadges(ui);
    rerender();
  });
  body.appendChild(wrap);
  paintAutoSkillBadges(ui);
}
