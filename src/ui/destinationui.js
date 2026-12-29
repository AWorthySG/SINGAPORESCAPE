import { requestGameFrame } from '../core/loop-controller.js';
import { currentLandmark, destinationKey, LANDMARK_LIMIT, LANDMARK_NAME_LIMIT, removeLandmark, saveLandmark, setFavourite } from '../game/destinations.js';
import { previewMapTravel } from '../game/tripplanner.js';
import { prepareTravelPreview } from '../game/travel.js';
import { MRT_FARE } from '../data/transport.js';

const pendingRoutes = new WeakMap();
const openPreviews = new WeakMap();
const routeWindow = (status) => status.closest('#modal-body') || status.parentElement;

/** Let the status paint before work starts. Retain the token through a
 *  worker reply so closing the map or switching pins cancels old results. */
function scheduleRoute(status, runSearch) {
  const windowBody = routeWindow(status);
  const previous = pendingRoutes.get(windowBody);
  if (previous && previous.status !== status) previous.status.hidden = true;
  const request = { status };
  pendingRoutes.set(windowBody, request);
  status.hidden = false;
  status.textContent = 'Finding route…';
  const active = () => pendingRoutes.get(windowBody) === request &&
    status.isConnected && !status.hidden && !status.closest('#modal-overlay.hidden');
  const run = () => { if (active()) runSearch(active); };
  if (typeof requestAnimationFrame === 'function') requestGameFrame(() => requestGameFrame(run));
  else run();
}

export function showRouteRequest(status, start) {
  scheduleRoute(status, () => {
    const started = start();
    status.hidden = !!started;
    status.textContent = started ? '' : 'Could not start travel. See the log for details.';
  });
}

function button(text, action) {
  const control = document.createElement('button');
  control.type = 'button'; control.textContent = text;
  control.className = 'wm-go'; control.onclick = action;
  return control;
}

const describeTravelLegs = (legs) => legs.map((leg) => leg.kind === 'walk'
  ? `Walk ${leg.tiles} ${leg.tiles === 1 ? 'tile' : 'tiles'}`
  : leg.kind === 'mrt' ? `MRT to ${leg.name} (${MRT_FARE} coins)` : `Ferry to ${leg.name}`).join(' → ') || 'Already here';

export function clearMapTravelPreview(status) {
  const windowBody = routeWindow(status);
  const preview = openPreviews.get(windowBody);
  if (preview) {
    preview.game.bus?.emit('warm-route', null);
    preview.panel.remove();
    if (preview.trigger) preview.trigger.hidden = false;
    preview.status.hidden = true;
    openPreviews.delete(windowBody);
  }
  const pending = pendingRoutes.get(windowBody);
  if (pending) {
    pending.status.hidden = true;
    pendingRoutes.delete(windowBody);
  }
  status.hidden = true;
  status.textContent = '';
}

export function showMapTravelPreview(status, game, target, confirm, trigger) {
  clearMapTravelPreview(status);
  scheduleRoute(status, active => prepareTravelPreview(game, [target], false, result => {
    if (!active()) return false;
    const routes = result ?? previewMapTravel(game, target);
    if (!routes.length) {
      status.textContent = 'Could not find a route. Try a nearer map pin.';
      return;
    }
    if (!routes[0].legs.length) {
      status.textContent = 'You are already here.';
      return;
    }
    status.hidden = true;
    const panel = document.createElement('section');
    panel.className = 'wm-travel-preview';
    panel.tabIndex = -1;
    panel.setAttribute('aria-label', `Travel to ${target.label || 'the selected point'}`);
    const title = document.createElement('strong');
    title.textContent = `Travel to ${target.label || 'selected point'}`;
    panel.append(title);
    for (const [i, route] of routes.entries()) {
      const card = document.createElement('div');
      card.className = 'wm-travel-option';
      const header = document.createElement('strong');
      const walk = route.legs.reduce((sum, leg) => sum + (leg.kind === 'walk' ? leg.tiles : 0), 0);
      const fare = route.fare ? `${route.fare} ${route.fare === 1 ? 'coin' : 'coins'}` : 'Free';
      const type = i === 0 ? 'Fastest route' : route.legs.some((leg) => leg.kind === 'ferry') ? 'Walk and ferry' : 'Walk only';
      header.textContent = `${type} · ${fare} · ${walk} ${walk === 1 ? 'tile' : 'tiles'} on foot`;
      const detail = document.createElement('p');
      detail.textContent = describeTravelLegs(route.legs);
      const actions = document.createElement('div');
      actions.className = 'wm-route-actions';
      actions.append(button(i === 0 ? `Start route · ${fare}` : `Start free route · ${type}`, () => {
        scheduleRoute(status, () => {
          if (confirm(route.fare)) return;
          clearMapTravelPreview(status);
          status.hidden = false;
          status.textContent = 'The route could not start. Preview it again.';
          trigger?.focus({ preventScroll: true });
        });
      }));
      card.append(header, detail, actions);
      panel.append(card);
    }
    const actions = document.createElement('div');
    actions.className = 'wm-route-actions';
    const cancel = button('Cancel', () => {
      clearMapTravelPreview(status);
      trigger?.focus({ preventScroll: true });
    });
    cancel.classList.add('wm-preview-cancel');
    actions.append(cancel);
    panel.append(actions);
    status.before(panel);
    if (trigger) trigger.hidden = true;
    openPreviews.set(routeWindow(status), { panel, status, game, trigger });
    game.bus?.emit('warm-route', { x: target.x, y: target.y, legs: routes[0].legs });
    panel.focus();
  }));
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

/** The atlas and terrain share the same list. Editing always keeps the
 *  original tile, even if the player or the map has moved in the meantime. */
export function mountLandmarkControls(header, game, showMarker) {
  const points = game.personalLandmarks || [];
  const row = document.createElement('div');
  row.className = 'wm-landmarks wm-route-actions';
  const mark = button('Mark my position', () => form.hidden ? edit(currentLandmark(game)) : close());
  mark.classList.add('wm-mark');
  mark.setAttribute('aria-expanded', 'false');
  row.append(mark);
  if (points.length) {
    const list = document.createElement('select');
    list.setAttribute('aria-label', 'Show my landmarks on the map');
    list.append(new Option(`My landmarks (${points.length})`, ''));
    for (const [i, p] of points.entries()) list.append(new Option(`${p.label} · ${p.x}, ${p.y}`, String(i)));
    list.onchange = () => {
      if (!list.value) return;
      const point = points[Number(list.value)];
      list.value = '';
      close();
      showMarker({ ...point, f: 'landmark' });
    };
    row.append(list);
  }
  const form = document.createElement('form');
  form.className = 'wm-landmark-editor wm-route-actions';
  form.hidden = true;
  const name = document.createElement('input');
  name.type = 'text';
  name.maxLength = LANDMARK_NAME_LIMIT;
  name.autocomplete = 'off';
  const label = document.createElement('label');
  const caption = document.createElement('span');
  label.append(caption, name);
  const submit = button('Save landmark', null);
  submit.type = 'submit';
  form.append(label, submit, button('Cancel', close));
  const status = document.createElement('p');
  status.className = 'wm-warn';
  status.setAttribute('role', 'status');
  status.hidden = true;
  header.append(row, form, status);
  let point;
  function close() {
    form.hidden = status.hidden = true;
    mark.setAttribute('aria-expanded', 'false');
    mark.focus();
  }
  function edit(tile) {
    point = tile;
    const existing = point && points.some((p) => p.x === point.x && p.y === point.y);
    const message = !point ? 'You can mark your position while alive outside the Endless Gate.'
      : !existing && points.length >= LANDMARK_LIMIT ? `Remove a landmark before saving another. You can keep ${LANDMARK_LIMIT}.` : '';
    status.textContent = message;
    status.hidden = !message;
    form.hidden = !!message;
    mark.setAttribute('aria-expanded', String(!message));
    if (message) return;
    caption.textContent = `${existing ? 'Rename landmark' : 'Landmark name'} · ${point.x}, ${point.y}`;
    name.value = point.label;
    name.focus();
    name.select();
  }
  form.onkeydown = (e) => {
    if (e.key !== 'Escape' || e.isComposing) return;
    e.preventDefault();
    e.stopPropagation();
    close();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const pin = saveLandmark(game, { ...point, label: name.value.trim() || point.label });
    if (pin) showMarker({ ...pin, f: 'landmark' }, true);
  };
  return {
    edit,
    remove: (pin) => { if (removeLandmark(game, pin)) showMarker(null, true); },
  };
}

export function mountSavedDestinations(parent, game, travel, warning, onChange) {
  const section = document.createElement('div');
  section.className = 'wm-saved-destinations';
  const status = document.createElement('p');
  status.className = 'wm-warn'; status.setAttribute('role', 'status'); status.hidden = true;
  parent.append(section, status);
  function draw() {
    clearMapTravelPreview(status);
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
        const go = button('Travel here', () => showMapTravelPreview(status, game, point, (fare) => travel(point, false, fare), go));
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
