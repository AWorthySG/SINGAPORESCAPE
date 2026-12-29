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
const labels = { menu: 'Menu tabs', target: 'Target details', tray: 'Quick items', effects: 'Buff details' };

export function installWorldFolds(root, resize) {
  const doc = root?.ownerDocument;
  if (!doc?.createElement) return;
  let saved;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch { /* Storage may be disabled. */ }
  const state = {}, actions = {};
  let compact = false, desktopTarget, phoneTarget = true;
  const persist = () => {
    try { localStorage.setItem(KEY, JSON.stringify(compact ? { ...state, target: desktopTarget } : state)); } catch { /* Keep this session's choice. */ }
  };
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
    actions[key] = folded => {
      if (state[key] === folded) return;
      // Don't leave a detached loot popover or a buff list open behind a grip.
      if (key === 'target' && folded) {
        for (const details of root.querySelectorAll('#boss-bar .boss-parts details[open]')) details.open = false;
      }
      if (key === 'effects') mount.querySelector('button[aria-controls="hud-buff-list"][aria-expanded="true"]:not(.world-fold)')?.click();
      show(folded);
    };
    button.addEventListener('click', () => {
      actions[key](!state[key]);
      // Phone target details start folded on each visit. Expanding them
      // must not alter the preference for the desktop or full HUD.
      if (compact && key === 'target') phoneTarget = state.target;
      else persist();
      resize();
    });
    // Keep player choices, including an explicit request for the expanded
    // HUD. New players see the target and their moves before advanced stats.
    show(saved?.[key] ?? (key === 'target' || key === 'tray'));
    mount.appendChild(button);
    // A stable flag avoids scanning inventory and ability descendants
    // for this handle each time a slot changes.
    mount.classList.add('has-fold-handle');
  }

  // The target and effects aren't always on screen. The layout editor
  // can still adjust them, and lets the player undo a bulk fold.
  const edit = field => {
    const original = { ...state };
    const choices = Object.keys(actions).map(key => {
      const label = doc.createElement('label'), input = doc.createElement('input');
      input.type = 'checkbox';
      input.checked = !state[key];
      input.onchange = () => { actions[key](!input.checked); resize(); };
      label.append(input, labels[key]);
      field.appendChild(label);
      return { key, input };
    });
    for (const button of field.querySelectorAll('[data-all]')) button.onclick = () => {
      const folded = button.dataset.all === 'fold';
      for (const { key, input } of choices) {
        input.checked = !folded;
        actions[key](folded);
      }
      resize();
    };
    return save => {
      if (save) persist();
      else for (const key of Object.keys(actions)) actions[key](original[key]);
    };
  };
  edit.compactTarget = value => {
    if (!actions.target || value === compact) return;
    if (value) desktopTarget = state.target;
    compact = value;
    actions.target(value ? phoneTarget : desktopTarget);
    resize();
  };
  return edit;
}
