// "Auto-use skills": the switches that say which active skills Auto Battle
// may press for you (game/autoSkillPrefs.js). They live in the Auto Battle
// settings window, and each skill button carries a small "A" badge that a
// right-click flips. Presses of your own are never affected.
import { abilityIconHTML } from '../render/icons.js';
import { allowAllAutoSkills, autoSkillAllowed, autoSkillChoices, autoSkillSwitchable, setAutoSkillAllowed } from '../game/autoSkillPrefs.js';
import { comboSkillsOff } from '../game/autoCombo.js';
import { selectedPath } from '../game/awakenings.js';
import { skillCost } from '../game/skillTiming.js';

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
      : on ? 'Auto Battle may use this skill. Right-click to stop it.' : 'Auto Battle leaves this skill to you. Right-click to allow it.';
  }
}

/** One line for the skill's hover card. */
export function autoSkillTip(game, ab) {
  if (!autoSkillSwitchable(ab)) return '';
  return `<br><i>Auto Battle: ${autoSkillAllowed(game, ab) ? 'may use it' : 'leaves it to you'} · right-click to change</i>`;
}

// A phone can emit contextmenu in the middle of a held preview. Only
// switch Auto on an explicit secondary mouse press, even on hybrid devices.
export function bindAutoSkillToggle(ui, btn, ab) {
  let rightClick = false;
  btn.addEventListener('pointerdown', e => {
    rightClick = e.button === 2 && e.pointerType === 'mouse';
  });
  btn.addEventListener('contextmenu', e => {
    e.preventDefault();
    if (!rightClick || ui._cancelSkillAim || !autoSkillSwitchable(ab)) return;
    rightClick = false;
    const on = flip(ui, ab);
    ui.game.msg(`Auto Battle ${on ? 'may use' : 'will leave you'} ${ab.name}${on ? '.' : ' to press yourself.'}`, 'system');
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
    ? 'Switch off any skill you want to save for yourself. You can still use it manually, including during a combo.'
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
