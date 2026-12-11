import { requestGameFrame } from '../core/loop-controller.js';
import { destinationKey, setFavourite } from '../game/destinations.js';

const pendingRoutes = new WeakMap();

/** Let the route status paint before running the existing synchronous search. */
export function showRouteRequest(status, start) {
  const windowBody = status.closest('#modal-body') || status.parentElement;
  const previous = pendingRoutes.get(windowBody);
  if (previous && previous.status !== status) previous.status.hidden = true;
  const request = { status };
  pendingRoutes.set(windowBody, request);
  status.hidden = false;
  status.textContent = 'Finding route…';
  const run = () => {
    if (pendingRoutes.get(windowBody) !== request) return;
    pendingRoutes.delete(windowBody);
    if (!status.isConnected || status.hidden || status.closest('#modal-overlay.hidden')) return;
    const started = start();
    status.hidden = !!started;
    status.textContent = started ? '' : 'Could not start travel. See the log for details.';
  };
  if (typeof requestAnimationFrame === 'function') requestGameFrame(() => requestGameFrame(run));
  else run();
}

function button(text, action) {
  const control = document.createElement('button');
  control.type = 'button'; control.textContent = text;
  control.className = 'wm-go'; control.onclick = action;
  return control;
}

export function favouriteControl(game, point, changed) {
  const control = button('', () => {
    if (setFavourite(game, point)) { refresh(); changed?.(); }
    else game.msg('Your favourites are full. Remove a destination to add another.', 'system');
  });
  function refresh() {
    const saved = game.destinations?.favourites.some((entry) => destinationKey(entry) === destinationKey(point));
    control.textContent = saved ? 'Remove favourite' : 'Add favourite';
    control.setAttribute('aria-pressed', String(!!saved));
  }
  refresh();
  return control;
}

export function mountSavedDestinations(parent, game, travel, warning, onChange) {
  const section = document.createElement('div');
  section.className = 'wm-saved-destinations';
  const status = document.createElement('p');
  status.className = 'wm-warn'; status.setAttribute('role', 'status'); status.hidden = true;
  parent.append(section, status);
  function draw() {
    const { favourites = [], recents = [] } = game.destinations || {};
    section.replaceChildren();
    section.hidden = !favourites.length && !recents.length;
    for (const [label, points] of [['Favourites', favourites], ['Recent destinations', recents]]) {
      if (!points.length) continue;
      const group = document.createElement('details');
      group.open = label === 'Favourites' ? points.length <= 3 : !favourites.length;
      const heading = document.createElement('summary');
      heading.textContent = `${label} (${points.length})`;
      group.append(heading);
      for (const point of points) {
        const row = document.createElement('div'); row.className = 'wm-saved-row';
        const name = document.createElement('span'); name.textContent = point.label;
        const caution = warning(point);
        const go = button(caution ? 'Travel anyway' : 'Travel here', () => showRouteRequest(status, () => travel(point)));
        go.classList.add(caution ? 'wm-favourite-caution' : 'wm-favourite-go');
        go.setAttribute('aria-label', `Travel to ${point.label}${caution ? ` (${caution})` : ''}`);
        row.append(name, go);
        if (label === 'Favourites') {
          const remove = button('×', () => {
            setFavourite(game, point); draw(); onChange?.();
            (section.querySelector('summary') || parent.querySelector('[data-map-view="atlas"]'))?.focus({ preventScroll: true });
          });
          remove.classList.add('wm-favourite-remove');
          remove.setAttribute('aria-label', `Remove ${point.label} from favourites`);
          row.append(remove);
        }
        if (caution) {
          const note = document.createElement('small'); note.className = 'wm-warn'; note.textContent = caution;
          row.append(note);
        }
        group.append(row);
      }
      section.append(group);
    }
  }
  draw();
  return draw;
}
