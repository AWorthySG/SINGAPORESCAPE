// The target handle is shared with touch screens. The original controls
// stay in the DOM so key bindings, the 2.5D view and the touch sheets share
// the same buttons. These preferences belong to the browser, not a character.
const KEY = 'singaporescape:3d-folds:1';
const handles = [
  ['menu', 'sidepanel', 'panel-tabs', 'menu shortcuts'],
  ['target', 'boss-bar-head', 'boss-bar-race class-playstyle-cue boss-bar-debuffs', 'target details'],
  ['tray', 'centre-hud', 'desk-bar quickbar', 'quick items'],
  ['effects', 'desk-effects', 'effect-summary-0 effect-summary-1', 'effect summaries'],
];

export function installWorldFolds(root, resize) {
  const doc = root?.ownerDocument;
  if (!doc?.createElement) return;
  let saved;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* Storage may be disabled. */ }
  const state = {};
  for (const [key, parent, controls, name] of handles) {
    const mount = doc.getElementById(parent);
    if (!mount || doc.getElementById('fold-' + key)) continue;
    if (key === 'effects') {
      mount.querySelectorAll('.desk-buffs em, .desk-debuffs em').forEach((node, i) => node.id = 'effect-summary-' + i);
    }
    const button = doc.createElement('button');
    button.type = 'button';
    button.id = 'fold-' + key;
    button.className = 'world-fold';
    button.setAttribute('aria-controls', controls);
    if (key === 'menu') button.textContent = 'Menu';
    const show = folded => {
      state[key] = folded;
      root.classList.toggle('folded-' + key, folded);
      button.setAttribute('aria-expanded', String(!folded));
      button.title = (folded ? 'Show ' : 'Fold ') + name;
      button.setAttribute('aria-label', button.title);
    };
    button.addEventListener('click', () => {
      // Don't leave a detached loot popover or a buff list open behind a grip.
      if (key === 'target' && !state[key]) {
        for (const details of root.querySelectorAll('#boss-bar .boss-parts details[open]')) details.open = false;
      }
      if (key === 'effects') mount.querySelector('button[aria-controls="hud-buff-list"][aria-expanded="true"]:not(.world-fold)')?.click();
      show(!state[key]);
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* Keep this session's choice. */ }
      resize();
    });
    show(saved?.[key] === true);
    mount.appendChild(button);
  }
}
