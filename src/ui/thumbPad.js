// Centres in CSS pixels, measured inwards and upwards from the safe corner.
// Keep the main combo on a shallow arc and utility actions on its outside.
// All seven skill slots have a home even if a class or set is still locked.
const portrait = {
  attack: [34, 34, 68], target: [165, 28, 48], step: [27, 101, 50],
  interact: [26, 215, 46], food: [156, 212, 44],
  Z: [104, 31, 54], X: [95, 96, 54], C: [160, 89, 52], V: [157, 149, 50],
  B: [93, 159, 56], technique: [95, 216, 46], set: [27, 162, 46],
};
// Same button diameters as portrait. Stagger the two inner columns
// towards the edge, keeping the food slot out of the centre of a phone.
const compactPortrait = {
  attack: [34, 34, 68], target: [155, 24, 48], step: [26, 97, 50],
  interact: [24, 199, 46], food: [138, 188, 44],
  Z: [99, 27, 54], X: [88, 85, 54], C: [146, 79, 52], V: [142, 135, 50],
  B: [84, 145, 56], technique: [79, 201, 46], set: [24, 149, 46],
};
// In landscape the scene is short, so keep all twelve actions in three
// staggered rows. Food and Interact are innermost. A cutout or browser
// toolbar can leave less than 300px even on a large phone.
const compactLandscape = {
  attack: [31, 31, 62], target: [144, 24, 46], step: [24, 90, 46],
  interact: [183, 126, 44], food: [194, 22, 44],
  Z: [92, 25, 50], X: [80, 79, 50], C: [133, 76, 48], V: [185, 73, 46],
  B: [77, 134, 52], technique: [130, 127, 46], set: [23, 140, 44],
};
const compactShort = {
  attack: [28, 28, 56], target: [134, 22, 44], step: [23, 81, 44],
  interact: [173, 118, 44], food: [182, 22, 44],
  Z: [84, 23, 46], X: [74, 73, 46], C: [124, 70, 46], V: [174, 70, 44],
  B: [73, 123, 48], technique: [123, 119, 44], set: [22, 129, 44],
};
const landscape = {
  attack: [37, 37, 74], target: [173, 31, 50], step: [32, 109, 52],
  interact: [225, 145, 46], food: [226, 28, 44],
  Z: [110, 32, 56], X: [99, 98, 54], C: [160, 91, 52], V: [221, 87, 48],
  B: [91, 159, 58], technique: [151, 151, 50], set: [27, 165, 46],
};
const short = {
  attack: [33, 33, 66], target: [161, 26, 46], step: [27, 99, 50],
  interact: [198, 133, 46], food: [211, 24, 44],
  Z: [101, 30, 54], X: [88, 89, 50], C: [146, 82, 48], V: [202, 78, 46],
  B: [80, 145, 52], technique: [137, 140, 46], set: [27, 150, 44],
};

export function thumbPad(mode, height, compact = false) {
  if (mode === 'portrait' && compact) return { width: 179, height: 224, slots: compactPortrait };
  if (mode === 'portrait') return { width: 197, height: 239, slots: portrait };
  if (compact) return height < 304
    ? { width: 204, height: 151, slots: compactShort }
    : { width: 216, height: 162, slots: compactLandscape };
  return height < 374
    ? { width: 236, height: 172, slots: short }
    : { width: 250, height: 188, slots: landscape };
}

// Sample the projection at the player's feet so dragging a skill and
// dragging Dodge point the same way in the tilted Depth view.
export function thumbDirection(game, dx, dy) {
  const { camera, player } = game;
  const length = Math.hypot(dx, dy);
  if (!length) return { x: 0, y: 0 };
  if (camera?.view3d && !game.pvpScene) return camera.view3d.aimDirection(dx, dy);
  if (camera?.proj?.()) {
    const c = player.renderCenter();
    const a = camera.worldToScreen(c.x, c.y);
    const k = 32 / length;
    const b = camera.screenToWorld(a.x + dx * k, a.y + dy * k);
    const x = b.x - c.x, y = b.y - c.y, d = Math.hypot(x, y);
    if (d > 0 && Number.isFinite(d)) return { x: x / d, y: y / d };
  }
  return { x: dx / length, y: dy / length };
}

function place(button, [x, y, size]) {
  if (!button) return;
  button.style.setProperty('--thumb-x', (x - size / 2) + 'px');
  button.style.setProperty('--thumb-y', (y - size / 2) + 'px');
  button.style.setProperty('--thumb-size', size + 'px');
}

// Only on viewport, handedness and loadout changes. Keep offsets local to
// each control so a weapon swap does not invalidate the entire HUD.
export function positionThumbPad(slots, doc = document) {
  for (const id of ['attack', 'target', 'interact', 'step']) place(doc.getElementById(id + '-btn'), slots[id]);
  place(doc.getElementById('quick-slot'), slots.food);
  place(doc.getElementById('aim-cancel'), slots.interact);
  // The fold button uses Dodge's space only when exploring with skills open.
  place(doc.getElementById('hud-abilities'), slots.step);
  const fan = doc.getElementById('ability-buttons');
  if (!fan) return;
  for (const btn of fan.children) {
    const key = btn.classList.contains('class-technique') ? 'technique'
      : btn.classList.contains('set-skill') ? 'set'
      : btn.classList.contains('passive') ? 'B' : btn.dataset.abilityKey;
    if (slots[key]) place(btn, slots[key]);
  }
}
