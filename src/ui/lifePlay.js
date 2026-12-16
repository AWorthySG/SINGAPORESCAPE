// Keep the activities and their artwork out of the startup graph.
import { SKILL_BY_ID } from '../data/skills.js';

export function openLifePlay(ui, skill = null, back = null) {
  if (!ui.game.lifePlay || ui.modal?.locked) return;
  const previous = ui.modal;
  import('./active/hub.js').then(({ openHub }) => {
    if (ui.modal === previous) openHub(ui, skill, back);
  }).catch(error => {
    console.warn('Life skill activities', error);
    ui.game.msg('Could not open activities. Reconnect and try again.', 'system');
  });
}

export function activityLink(ui, container, skill, beforeOpen) {
  const model = ui.game.lifePlay;
  if (!model || SKILL_BY_ID[skill]?.group === 'combat' || !container.ownerDocument) return;
  const button = container.ownerDocument.createElement('button');
  button.type = 'button';
  button.className = 'lp-launch';
  const mode = model.mode(skill), pct = model.bonus(skill);
  button.textContent = 'H2 Economics & GP Paper 2  ·  ' + (pct ? '+' + pct + '% XP' : mode === 'auto' ? 'Try a quiz' : mode === 'active' ? 'Active' : 'Assisted') + '  ›';
  button.onclick = () => {
    beforeOpen?.();
    openLifePlay(ui, skill, () => ui.openSkillGuide(skill));
  };
  container.appendChild(button);
}
