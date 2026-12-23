import { setGameTimeout, clearGameTimer } from '../core/loop-controller.js';
import { TOWN_RAIDS } from '../data/townRaids.js';
import { changeCountry, prepareCountry } from '../game/overseasTravel.js';
import { travelIssue } from '../game/expeditions.js';

const charts = {
  Malaysia: () => import('../data/travelMalaysia.js'),
  Indonesia: () => import('../data/travelIndonesia.js'),
};

const el = (parent, tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = 'cm-' + cls;
  if (text != null) node.textContent = text;
  parent.append(node);
  return node;
};
function button(parent, cls, text, act) {
  const b = el(parent, 'button', cls, text);
  b.type = 'button';
  b.onclick = act;
  return b;
}
function loadImage(src, signal) {
  return new Promise(resolve => {
    const image = new Image();
    const finish = () => {
      clearGameTimer(timer);
      signal.removeEventListener('abort', finish);
      image.onload = image.onerror = null;
      resolve(image.complete && image.naturalWidth ? image : null);
    };
    const timer = setGameTimeout(finish, 8000);
    image.onload = () => image.decode ? image.decode().then(finish, finish) : finish();
    image.onerror = finish;
    signal.addEventListener('abort', finish, { once: true });
    image.src = src;
  });
}

async function crossing(root, destination, files, signal, back, game) {
  const panel = el(root, 'div', 'crossing');
  root.replaceChildren(panel);
  const copy = el(panel, 'div', 'ticket');
  el(copy, 'span', 'kicker', 'Overseas travel');
  el(copy, 'h2', '', destination === 'Singapore' ? 'Returning to Singapore' : 'Travelling to ' + destination);
  const preview = el(copy, 'div', 'preview');
  const bar = el(copy, 'progress', 'progress');
  bar.max = files.length + (back ? 1 : 0);
  bar.value = 0;
  bar.setAttribute('aria-label', 'Loading ' + destination);
  const status = el(copy, 'p', '', 'Preparing the world…');
  status.setAttribute('role', 'status');
  if (back) button(copy, 'back', 'Back to departures', back);
  const slots = files.map(() => el(preview, 'span'));
  function progress() {
    if (signal.aborted) return;
    bar.value++;
    status.textContent = Math.round(100 * bar.value / bar.max) + '% · Preparing ' + destination;
  }
  const world = back ? Promise.all([charts[destination](), import('../data/overseasWorld.js')])
    .then(([chart, { buildOverseasWorld }]) => {
      if (signal.aborted) return;
      const scene = game._overseasScenes?.[destination] ||
        prepareCountry(game, buildOverseasWorld(destination, chart.default));
      progress();
      return scene;
    }) : null;
  const pictures = files.map(async (src, i) => {
    const img = await loadImage(src, signal);
    if (signal.aborted) return;
    if (img) { img.alt = ''; slots[i].append(img); }
    progress();
  });
  const [scene] = await Promise.all([world, ...pictures]);
  return scene;
}

export function returnToSingapore(ui) {
  if (ui.game.world.country) openCountryMap(ui, 'Singapore');
}

// The modal pauses the simulation only during the crossing. It is removed
// before gameplay resumes, leaving the normal canvas, controls and HUD.
export function openCountryMap(ui, country, back = null, onArrival = null) {
  const game = ui.game, origin = game.world;
  const returning = country === 'Singapore';
  if (returning !== !!origin.country || (!returning && !Object.hasOwn(charts, country))) return;
  const issue = travelIssue(game);
  if (issue) { game.msg(issue, 'system'); return; }
  const port = origin.country === 'Malaysia' ? 'mrt-entry-woodlands' : 'ferry_landing';
  const files = returning ? ['assets/world/obj-' + port + '.webp', 'assets/world/ground-grass.webp']
    : TOWN_RAIDS.filter(t => t.country === country).map(t => 'assets/overseas/' + t.landmark + '.webp');
  game.releaseAttack();
  game.player.stick = null;
  ui.openModal('Travel · ' + country, body => {
    const modal = ui.modal;
    if (modal.countryMap) return;
    modal.countryMap = country;
    modal.sportsRound = true;
    const root = el(body, 'section', 'root');
    body.replaceChildren(root);
    const scope = new AbortController();
    const { signal } = scope;
    const reveal = new Promise(resolve => {
      const timer = setGameTimeout(resolve, 420);
      modal.leaveArena = () => { scope.abort(); clearGameTimer(timer); resolve(); };
    });
    const close = () => {
      modal.locked = false;
      ui.closeModal();
    };
    const cancel = () => { if (back) back(); else close(); };
    const load = crossing(root, country, files, signal, returning ? null : cancel, game);
    Promise.all([load, reveal]).then(([scene]) => {
      if (signal.aborted || ui.modal !== modal) return;
      if (origin !== game.world || !changeCountry(game, scene)) return close();
      close();
      game.msg(returning ? 'Welcome back to Singapore.' : 'Welcome to ' + country + '. Speak to a town guide for quests. Open Map to find your way home.', 'system');
      onArrival?.();
    }).catch(error => {
      if (signal.aborted || ui.modal !== modal) return;
      console.error('Travel interrupted', error);
      const card = el(root, 'div', 'ticket');
      root.replaceChildren(card);
      el(card, 'h2', '', 'Travel interrupted');
      el(card, 'p', '', 'Current map · ' + (game.world.country || 'Singapore'));
      if (origin === game.world) button(card, 'back', 'Try again', () => openCountryMap(ui, country, back, onArrival));
      button(card, 'back', 'Resume playing', close);
    });
  }, { locked: true });
}
