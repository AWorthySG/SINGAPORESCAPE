// Include these windows in the same release and offline cache as Combat.
// A running game can outlive the on-demand files from its original release.
import { openWeaponGrowth } from './weaponGrowth.js';
import { openCombatSimulator } from './combatSimulator.js';
import { openExpeditions, openOverseas } from './expeditions.js';

const tools = {
  growth: { name: 'Weapon growth', open: openWeaponGrowth },
  simulator: { name: 'Simulator', open: openCombatSimulator },
  dungeons: { name: 'Dungeons', open: openExpeditions },
  overseas: { name: 'Overseas', open: openOverseas },
};

export function openCombatTool(ui, key, back) {
  const tool = tools[key];
  if (ui.modal?.locked) {
    ui.game.msg(`Finish your current activity before opening ${tool.name}.`, 'system');
    return;
  }
  try {
    tool.open(ui, back);
  } catch (error) {
    // Keep a rendering failure visible even with the activity log folded.
    console.error(`Could not open ${tool.name}`, error);
    ui.openModal(tool.name, body => {
      const notice = document.createElement('p');
      notice.setAttribute('role', 'alert');
      notice.textContent = `${tool.name} couldn’t open. If this keeps happening, refresh the game.`;
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'wm-go';
      retry.textContent = 'Try again';
      retry.onclick = () => openCombatTool(ui, key, back ?? null);
      body.replaceChildren(notice, retry);
    }, { back });
  }
}
