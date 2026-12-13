import { MRT_FARE } from '../data/transport.js';
import { changeTrip, goTripStop, previewTrip } from '../game/tripplanner.js';
import { prepareTravelPreview } from '../game/travel.js';

const describe = (legs) => !legs ? 'Route unavailable' : legs.map((l) => l.kind === 'walk'
  ? `Walk ${l.tiles} ${l.tiles === 1 ? 'tile' : 'tiles'}`
  : l.kind === 'mrt' ? `MRT to ${l.name} (${MRT_FARE} coins)` : `Ferry to ${l.name}`).join(' → ') || 'Already here';

function button(label, action, name = label) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.setAttribute('aria-label', name);
  el.onclick = action;
  return el;
}

export function openTripPlanner(ui, back = () => ui.openWorldMap()) {
  const game = ui.game;
  let planned = false;
  ui.openModal('Trip planner', (body) => {
    const draw = () => {
      game.bus?.emit('warm-route', null);
      const stops = game.tripStops || [];
      const root = document.createElement('div');
      root.className = 'field-panel trip-panel';
      if (stops.some((s) => !s.done)) {
        const top = document.createElement('div');
        top.className = 'field-actions';
        top.append(button('Show routes', () => { planned = true; draw(); }));
        root.append(top);
      }
      if (!stops.length) {
        const hint = document.createElement('p');
        hint.textContent = 'Select a landmark or tile on the playable map and choose Add stop.';
        root.append(hint);
      }
      const captions = [];
      const list = document.createElement('ol');
      list.className = 'field-list';
      const edit = (fn) => { const copy = [...stops]; fn(copy); changeTrip(game, copy); draw(); };
      for (const [i, stop] of stops.entries()) {
        const row = document.createElement('li');
        row.className = 'field-card';
        const caption = document.createElement('strong');
        caption.textContent = `${i + 1}. ${stop.label}`;
        const info = document.createElement('p');
        info.className = 'trip-leg';
        info.textContent = stop.done ? 'Arrived' : planned ? 'Finding route…' : 'Queued';
        if (!stop.done) captions.push([i, info]);
        const actions = document.createElement('div');
        actions.className = 'field-actions';
        if (!stop.done) actions.append(button(game.tripTarget?.index === i ? 'Resume' : 'Go to stop', () => {
          if (goTripStop(game, i)) ui.closeModal();
        }, `Go to ${stop.label}`));
        const map = button('Show on map', () => ui.openWorldMap(stop, { back: ui.rememberModal?.(map) }), `Show ${stop.label} on map`);
        actions.append(map);
        if (i) actions.append(button('Move up', () => edit((copy) => { [copy[i - 1], copy[i]] = [copy[i], copy[i - 1]]; }), `Move ${stop.label} up`));
        actions.append(button('Remove', () => edit((copy) => copy.splice(i, 1)), `Remove ${stop.label}`));
        row.append(caption, info, actions);
        list.append(row);
      }
      root.append(list);
      if (stops.some((s) => s.done)) root.append(button('Clear visited stops', () => edit((copy) => {
        copy.splice(0, copy.length, ...copy.filter((s) => !s.done));
      })));
      body.replaceChildren(root);
      if (planned && captions.length) prepareTravelPreview(game, stops, true, result => {
        if (body.contains?.(root) === false || stops !== game.tripStops) return;
        const routes = result ?? previewTrip(game);
        const index = captions[0][0];
        if (routes[index]?.length) game.bus?.emit('warm-route', { ...stops[index], legs: routes[index] });
        for (const [i, info] of captions) info.textContent = stops[i].done ? 'Arrived' : describe(routes[i]);
      });
    };
    draw();
  }, { back });
  ui.modal.kind = 'trip-planner';
}
