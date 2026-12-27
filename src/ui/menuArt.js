// Keep the original illustration even while a model is being inspected.
// The button belongs to one page, so no preference leaks into game saves.
export function optionalModel(after, game, mount, {label = 'Inspect in 3D', open = false} = {}) {
  const view = game?.camera?.view3d;
  if (!after || !view?.portrait) return;
  const doc = after.ownerDocument;
  const root = doc.createElement('div');
  root.className = 'model-option';
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'model-inspect';
  button.textContent = label;
  button.setAttribute('aria-expanded', 'false');
  root.append(button);
  after.after(root);
  let viewer;
  function toggle() {
    if (viewer) {
      viewer.release?.();
      viewer = null;
      root.replaceChildren(button);
      button.textContent = label;
    } else {
      if (game.camera?.view3d === view && view.portrait) viewer = mount(button);
      if (!viewer) {
        root.remove();
        return;
      }
      button.textContent = 'Close 3D view';
    }
    button.setAttribute('aria-expanded', String(!!viewer));
  }
  // The controls have their own handlers. A tap here must never equip,
  // craft or select another entry in an outer menu.
  root.addEventListener('click', event => event.stopPropagation());
  button.addEventListener('click', toggle);
  if (open) toggle();
  return {root, get open() { return !!viewer; }};
}
