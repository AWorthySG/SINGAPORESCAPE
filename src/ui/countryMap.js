import { requestGameFrame, cancelGameFrame, setGameTimeout, clearGameTimer } from '../core/loop-controller.js';
import { TOWN_RAIDS } from '../data/townRaids.js';
import { EXPEDITION_TIERS } from '../data/expeditions.js';
import { vehiclePassive } from '../data/abilities.js';
import { heroArtSrc } from '../render/sprites.js';
import { drawRide, rideHead } from '../render/vehicleRide.js';
import { motionOff } from './motion.js';

// Coordinates are drawn on a 1000 × 680 travel chart. A stop sits ON the
// line the player travels, even when the chart stretches to a phone screen.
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
function position(node, x, y) {
  node.style.left = x / 10 + '%';
  node.style.top = y / 6.8 + '%';
}
function makeRoute(chart, places) {
  let length = 0;
  const edges = [], stops = [];
  for (const [i, [x, y, id]] of chart.points.entries()) {
    if (i) {
      const [x0, y0, , ferry] = chart.points[i - 1];
      const dx = x - x0, dy = y - y0, span = Math.hypot(dx, dy);
      edges.push({ x0, y0, dx, dy, span, start: length, end: length + span, ferry });
      length += span;
    }
    if (id) stops.push({ place: places.find(p => p.id === id), x, y, at: length });
  }
  return { edges, stops };
}

// The visible road, touch projection and travel distance share one polyline.
function pointAt(edges, at) {
  const edge = edges.find(e => e.end >= at) || edges.at(-1);
  const k = (at - edge.start) / edge.span;
  return { x: edge.x0 + k * edge.dx, y: edge.y0 + k * edge.dy, ferry: edge.ferry };
}
function closestPoint(edges, x, y, w, h) {
  let squared = Infinity, closest = 0;
  for (const e of edges) {
    const dx = e.dx * w, dy = e.dy * h;
    const ax = x - e.x0 * w, ay = y - e.y0 * h;
    const k = Math.max(0, Math.min(1, (ax * dx + ay * dy) / (dx * dx + dy * dy)));
    const d = (ax - k * dx) ** 2 + (ay - k * dy) ** 2;
    if (d < squared) { squared = d; closest = e.start + k * e.span; }
  }
  return closest;
}

function terrain(scene, chart, edges) {
  // Static layers stay out of the frame loop. The coast has a reef, beach
  // and raised grass lip. The Siak and the peninsula each have their own cut.
  const land = [chart.coast, ...chart.islands].join(' ');
  const trace = ferry => edges.filter(e => !!e.ferry === ferry)
    .map(e => 'M' + e.x0 + ' ' + e.y0 + 'l' + e.dx + ' ' + e.dy).join('');
  const road = trace(false), sea = trace(true);
  const scatter = (list, id) => list.map(([x,y]) => `<use href="#cm-${id}" x="${x}" y="${y}"/>`).join('');
  const paper = el(scene, 'div', 'paper');
  paper.innerHTML = `<svg viewBox="0 0 1000 680" preserveAspectRatio="none" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
  <defs>
    <linearGradient id="cm-water" x2=".25" y2="1"><stop stop-color="#92e1dd"/><stop offset="1" stop-color="#4ca4ba"/></linearGradient>
    <linearGradient id="cm-land" x2=".85" y2=".55"><stop stop-color="#c4db70"/><stop offset=".45" stop-color="#9bce71"/><stop offset="1" stop-color="#64b989"/></linearGradient>
    <pattern id="cm-ripples" width="112" height="72" patternUnits="userSpaceOnUse">
      <path d="M21 14q9 6 18 0t18 0M85 52q8 4 14 0M5 41h11M64 31h7" fill="none" stroke="#e0ffff" stroke-width="3" opacity=".52"/>
    </pattern>
    <pattern id="cm-grass" width="113" height="80" patternUnits="userSpaceOnUse">
      <path d="M27 17l4 6 6-8M88 68l4 5M61 35l4 7 6-7" fill="none" stroke="#508650" stroke-width="3" opacity=".38"/>
      <circle cx="8" cy="57" r="3" fill="#fff2ad"/><circle cx="18" cy="52" r="2" fill="#fff8d1"/>
    </pattern>
    <g id="cm-hill"><ellipse rx="49" ry="17" cy="8" fill="#316447" opacity=".24"/>
      <path d="M-46 8L-21-39Q-15-51-8-44L4-28 17-63Q23-71 31-56L54 10Q10 19-46 8Z" fill="#438465" stroke="#326453" stroke-width="4"/>
      <path d="M-42 5L-15-43-19-15-7 8ZM-4 9L22-63 21-23 31 8Z" fill="#8cc06a"/>
      <path d="M10-39L21-63 32-44 24-48 21-39 18-46Z" fill="#fcf3b2"/>
    </g>
    <g id="cm-pocket"><ellipse rx="34" ry="10" cy="4" fill="#246848" opacity=".29"/>
      <path d="M-27 4Q-41-13-21-19Q-17-38 5-27Q24-37 23-13Q39-6 26 3Z" fill="#298357" stroke="#2e6452" stroke-width="4"/>
      <path d="M-27-8Q-25-20-15-15Q-9-33 1-19Q14-28 15-15L0-10-8-12Z" fill="#b1db63"/>
    </g>
  </defs>
  <path fill="url(#cm-water)" d="M0 0H1000V680H0Z"/><path fill="url(#cm-ripples)" d="M0 0H1000V680H0Z"/>
  <path d="${land}" fill="none" stroke="#75e1d0" stroke-width="52" opacity=".85"/>
  <path d="${land}" fill="none" stroke="#c1f5e5" stroke-width="27"/>
  <path d="${land}" fill="url(#cm-land)" stroke="#487666" stroke-width="17"/>
  <path d="${land}" fill="url(#cm-grass)" stroke="#f8de9b" stroke-width="12"/>
  <path d="${chart.river}" stroke="#adf4e2" stroke-width="11" fill="none"/>
  <path d="${chart.river}" stroke="#53aaba" stroke-width="6" fill="none"/>
  ${scatter(chart.hills, 'hill')}${scatter(chart.details, 'pocket')}
  <path d="${road}" fill="none" stroke="#795936" stroke-width="21"/>
  <path d="${road}" fill="none" stroke="#ffdd9a" stroke-width="15"/>
  <path d="${road}" fill="none" stroke="#fffbea" stroke-width="4" stroke-dasharray="9 12"/>
  <path d="${sea}" fill="none" stroke="#155770" stroke-width="11"/>
  <path d="${sea}" fill="none" stroke="#fcffed" stroke-width="5" stroke-dasharray="9 15"/>
  </svg>`;
  for (const [x,y,name] of chart.labels) position(el(scene, 'span', 'label', name), x, y);
  el(scene, 'span', 'north', 'N').setAttribute('aria-hidden', 'true');
}

// Decode individual images before handing them to the map. A bad route
// illustration gets a named marker in its place, never a trapped player.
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

async function crossing(root, destination, files, signal, back) {
  const panel = el(root, 'div', 'crossing');
  root.replaceChildren(panel);
  const copy = el(panel, 'div', 'ticket');
  el(copy, 'span', 'kicker', 'Overseas expeditions');
  el(copy, 'h2', '', destination === 'Singapore' ? 'Returning to Singapore' : 'Travelling to ' + destination);
  const preview = el(copy, 'div', 'preview');
  const bar = el(copy, 'progress', 'progress');
  bar.max = files.length + (back ? 1 : 0);
  bar.value = 0;
  bar.setAttribute('aria-label', 'Loading ' + destination);
  const status = el(copy, 'p', '', 'Preparing the route…');
  status.setAttribute('role', 'status');
  if (back) button(copy, 'back', 'Back to departures', back);
  const slots = files.map(() => el(preview, 'span'));
  function progress() {
    if (signal.aborted) return;
    bar.value++;
    status.textContent = Math.round(100 * bar.value / bar.max) + '% · Preparing ' + destination;
  }
  // Route geometry is a separate chunk for each country. Returning to
  // Singapore resumes the original scene, so it needs no new chart.
  const route = back ? charts[destination]().then(module => {
    progress();
    return module.default;
  }) : null;
  const pictures = files.map(async (src, i) => {
    const img = await loadImage(src, signal);
    if (!signal.aborted) {
      if (img) { img.alt = ''; slots[i].append(img); }
      progress();
    }
    return img;
  });
  const [chart, images] = await Promise.all([route, Promise.all(pictures)]);
  return { chart, images };
}

function mapBoard(ui, modal, root, country, resumeTownId, { chart, images }, leave, onRaid) {
  const places = TOWN_RAIDS.filter(p => p.country === country);
  const { stops, edges } = makeRoute(chart, places);
  const { game } = ui, cls = game.jobClass, ride = vehiclePassive(cls)?.ride;
  const quiet = motionOff(game);
  const hero = images[places.length];
  const local = new AbortController(), { signal } = local;
  const active = () => !signal.aborted && ui.modal === modal;
  let frame = null, last = null, stride = 0, facing = 1, manual = null, manualStart = 0;
  const atTown = id => stops.find(stop => stop.place.id === id);
  const start = atTown(resumeTownId) || atTown(places[0].id);
  let at = start.at, goal = at, selected = start;
  const board = el(root, 'div', 'board');
  root.replaceChildren(board);
  const scene = el(board, 'div', 'scene');
  scene.setAttribute('role', 'group');
  scene.setAttribute('aria-label', chart.region + ' travel map');
  terrain(scene, chart, edges);
  for (const stop of stops) {
    const { place, x, y } = stop;
    const index = places.indexOf(place);
    const marker = stop.marker = button(scene, 'marker', '', () => travel(stop.at));
    marker.setAttribute('aria-label', 'Travel to ' + place.name);
    position(marker, x, y);
    const medallion = el(marker, 'span', 'seal', images[index] ? '' : place.name[0]);
    if (images[index]) medallion.append(images[index]);
    el(marker, 'b', '', place.name);
  }
  const player = el(scene, 'div', 'player');
  player.setAttribute('aria-hidden', 'true');
  const sprite = el(player, 'canvas');
  sprite.width = 192;
  sprite.height = 136;
  const ctx = sprite.getContext('2d');
  const detail = el(board, 'section', 'stop');
  const view = el(detail, 'div', 'view');
  const copy = el(detail, 'div', 'copy');
  const travelState = el(copy, 'strong', 'kicker');
  const name = el(copy, 'h2');
  const boss = el(copy, 'p');
  const record = el(copy, 'strong', 'record');
  const district = el(copy, 'small');
  const action = button(detail, 'action', 'View raid', () => {
    if (active() && at === goal && at === selected.at) onRaid(selected.place);
  });
  const stopsBar = el(board, 'div', 'stops');
  for (const [i, place] of places.entries()) {
    const stop = atTown(place.id);
    stop.button = button(stopsBar, 'town', place.name, () => travel(stop.at));
    stop.button.setAttribute('aria-keyshortcuts', String(i + 1));
  }
  const foot = el(root, 'div', 'foot');
  button(foot, 'back', 'Departures', () => leave(true));
  el(foot, 'p', 'tip', 'Tap a town or route. Use arrows or WASD to travel, or 1–3 to choose a town.');
  button(foot, 'home', 'Return to Singapore', () => leave(false));
  const status = el(root, 'span', 'sr');
  status.setAttribute('role', 'status');
  if (images.some(img => !img)) el(root, 'small', 'notice', 'Some pictures could not load. You can still travel and raid.');
  const nearest = value => stops.reduce((a,b) => Math.abs(a.at - value) <= Math.abs(b.at - value) ? a : b);
  function updatePanel() {
    const docked = at === goal && selected.at === at;
    const { place } = selected;
    const picture = images[places.indexOf(place)];
    view.replaceChildren();
    if (picture) view.append(picture.cloneNode());
    else view.textContent = place.name[0];
    name.textContent = place.name;
    boss.textContent = 'Raid · ' + place.boss[1];
    const cleared = game.expeditions?.[place.id]?.length || 0;
    record.textContent = cleared + ' / ' + EXPEDITION_TIERS.length + ' tiers cleared';
    district.textContent = place.districts.join(' · ');
    action.disabled = !docked;
    action.textContent = docked ? 'View raid' : at === goal ? 'Reach town to raid' : 'Travelling…';
    action.setAttribute('aria-label', action.textContent + ' · ' + place.name);
    for (const stop of stops) {
      for (const control of [stop.button, stop.marker]) {
        control.setAttribute('aria-pressed', String(stop === selected));
        if (docked && stop === selected) control.setAttribute('aria-current', 'location');
        else control.removeAttribute('aria-current');
      }
    }
    status.textContent = docked ? 'Arrived in ' + place.name : at === goal ? 'Between towns' : 'Travelling to ' + place.name;
  }
  function paint() {
    const point = pointAt(edges, at);
    const sailing = point.ferry && !stops.some(stop => stop.at === at);
    const moving = goal !== at;
    const label = !moving ? at === selected.at ? 'You are here' : 'Between towns'
      : sailing ? 'Island ferry' : chart.road;
    if (travelState.textContent !== label) travelState.textContent = label;
    position(player, point.x, point.y);
    ctx.setTransform(2, 0, 0, 2, 96, 117);
    ctx.clearRect(-48, -59, 96, 69);
    const sway = moving && !quiet ? Math.sin(stride * .11) : 0;
    ctx.fillStyle = '#12364666';
    ctx.beginPath();
    ctx.ellipse(0, 1, sailing ? 43 : ride ? 32 : 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (sailing) {
      ctx.fillStyle = '#e5f9fa'; ctx.strokeStyle = '#16293a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-39,-12); ctx.lineTo(39,-12);
      ctx.lineTo(31,1); ctx.lineTo(-29,1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e86956'; ctx.fillRect(-34,-9,68,4);
      ctx.fillStyle = '#fff9c8'; ctx.fillRect(-25,-5,9,3); ctx.fillRect(12,-5,9,3);
    }
    const deck = sailing ? -12 + sway : 0;
    if (ride) drawRide(ctx, cls, 0, deck, sailing ? 36 : 46, facing, stride * 3, moving && !quiet && !sailing);
    else if (hero) {
      ctx.scale(facing, 1);
      const width = 44 * hero.naturalWidth / hero.naturalHeight;
      ctx.drawImage(hero, -width / 2, deck - 44 - 3 * Math.abs(sway), width, 44);
    } else {
      ctx.fillStyle = '#fff7d7'; ctx.strokeStyle = '#14202b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, deck - 14, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }
  function tick(time) {
    frame = null;
    if (!active()) return;
    const dt = last == null ? 0 : Math.min(70, Math.max(0, time - last));
    last = time;
    const speed = pointAt(edges, at).ferry ? 180 : 155 * (ride?.speed || 1);
    const delta = dt * speed / 1000;
    const dist = Math.min(Math.abs(goal - at), delta);
    at = dist >= Math.abs(goal - at) ? goal : at + facing * dist;
    stride += dist;
    paint();
    if (at !== goal) frame = requestGameFrame(tick);
    else { manual = null; last = null; updatePanel(); }
  }
  function travel(target, key = null) {
    if (!active()) return;
    manual = key;
    if (key) manualStart = at;
    selected = nearest(target);
    goal = Math.abs(selected.at - target) < 24 ? selected.at : target;
    if (at !== goal) facing = Math.sign(goal - at);
    else last = null;
    updatePanel();
    paint();
    if (frame == null && at !== goal) frame = requestGameFrame(tick);
  }
  scene.addEventListener('click', e => {
    if (e.target.closest('button')) return;
    const rect = scene.getBoundingClientRect();
    travel(closestPoint(edges, e.clientX - rect.left, e.clientY - rect.top, rect.width / 1000, rect.height / 680));
  }, { signal });
  const direction = { a: -1, arrowleft: -1, d: 1, arrowright: 1, w: -2, arrowup: -2, s: 2, arrowdown: 2 };
  window.addEventListener('keydown', e => {
    if (!active() || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
    const key = e.key.toLowerCase(), dir = Object.hasOwn(direction, key) && direction[key];
    if (!dir && key !== 'escape' && !/^[123]$/.test(key)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat) return;
    if (key === 'escape') { leave(true); return; }
    if (!dir) { travel(atTown(places[Number(key) - 1].id).at); return; }
    const point = pointAt(edges, at);
    const candidates = stops.filter(stop => stop.at !== at &&
      (Math.abs(dir) === 2 ? stop.y - point.y : stop.at - at) * dir > 0);
    if (candidates.length) {
      const next = candidates.sort((a,b) => Math.abs(a.at - at) - Math.abs(b.at - at))[0];
      travel(next.at, key);
    }
  }, { capture: true, signal });
  window.addEventListener('keyup', e => {
    if (manual !== e.key.toLowerCase()) return;
    e.preventDefault();
    // A tap sends the traveller to the next stop. A longer press lets
    // them pull over between towns when they release the key.
    if (Math.abs(manualStart - at) > 24) travel(at);
    else manual = null;
  }, { capture: true, signal });
  window.addEventListener('blur', () => { if (manual) travel(at); }, { signal });
  if (ride) rideHead(cls)?.addEventListener('load', paint, { once: true, signal });
  updatePanel();
  paint();
  return () => { local.abort(); if (frame != null) cancelGameFrame(frame); };
}

// The overseas board owns travel only. The Singapore player, their queued
// actions and their save coordinates stay intact behind the locked modal.
export function openCountryMap(ui, country, back, onRaid, resumeTownId = null) {
  if (!Object.hasOwn(charts, country)) return back();
  const places = TOWN_RAIDS.filter(p => p.country === country);
  const cls = ui.game.jobClass;
  ui.game.releaseAttack?.();
  if (ui.game.player) ui.game.player.stick = null;
  ui.openModal(country + ' travel map', body => {
    const modal = ui.modal;
    if (modal.countryMap) return;
    modal.countryMap = country;
    modal.sportsRound = true;
    const root = el(body, 'section', 'root');
    body.replaceChildren(root);
    body.scrollTop = 0;
    let stopBoard, crossingScope, timer, leaving = false;
    const cleanup = () => {
      crossingScope?.abort();
      if (timer != null) clearGameTimer(timer);
      stopBoard?.();
      stopBoard = null;
    };
    modal.leaveArena = cleanup;
    function load(destination, files, done) {
      cleanup();
      crossingScope = new AbortController();
      const { signal } = crossingScope;
      const goBack = destination !== 'Singapore' ? () => leave(true) : null;
      const ready = crossing(root, destination, files, signal, goBack);
      // Keep even a cached crossing legible. Progress follows actual requests.
      const reveal = new Promise(resolve => {
        timer = setGameTimeout(resolve, resumeTownId && goBack ? 0 : 420);
        signal.addEventListener('abort', resolve, { once: true });
      });
      Promise.all([ready, reveal]).then(([assets]) => {
        if (!signal.aborted && ui.modal === modal) done(assets);
      }).catch(error => {
        if (signal.aborted || ui.modal !== modal) return;
        console.error('Could not load the travel map', error);
        const errorCard = el(root, 'div', 'ticket');
        root.replaceChildren(errorCard);
        el(errorCard, 'h2', '', 'Travel interrupted');
        el(errorCard, 'p', '', 'The map could not load. Your character is safe in Singapore.');
        button(errorCard, 'back', 'Try again', () => load(destination, files, done));
        button(errorCard, 'back', 'Back to departures', back);
      });
    }
    function leave(departures) {
      if (leaving || ui.modal !== modal) return;
      leaving = true;
      body.scrollTop = 0;
      const port = country === 'Malaysia' ? 'mrt-entry-woodlands' : 'ferry_landing';
      load('Singapore', ['assets/world/obj-' + port + '.webp', 'assets/world/ground-grass.webp', heroArtSrc(cls)].filter(Boolean), () => {
        modal.locked = false;
        if (departures && back) back();
        else ui.closeModal();
      });
    }
    if (vehiclePassive(cls)) rideHead(cls);
    const files = places.map(place => 'assets/overseas/' + place.id + '.webp');
    if (cls) files.push(heroArtSrc(cls));
    load(country, files, assets => {
      stopBoard = mapBoard(ui, modal, root, country, resumeTownId, assets, leave, onRaid);
    });
  }, { locked: true });
}
