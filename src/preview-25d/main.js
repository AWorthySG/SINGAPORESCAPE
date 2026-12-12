import { MAX_HEALTH, PreviewArea, START, TARGETS } from './area.js';
import { ACCOUNT_KEY, PreviewSession } from './session.js';
import { buildScene } from './scene.js';
import { MeshBuilder, PreviewRenderer } from './webgl.js';
import { LoopController, useLoopController } from '../core/loop-controller.js';
import { BESTIARY_ART_REVISION } from '../config.js';

const byId = (id) => document.getElementById(id);
const asset = (path) => `../assets/${path}.webp`;
const canvas = byId('world');
const markers = byId('markers');
const dialog = byId('panel');
const error = byId('render-error');
const itemNames = { coins: 'coins', logs: 'logs', feathers: 'feathers' };
const actions = { guide: 'Talk', fight: 'Fight', gather: 'Chop', bank: 'Bank' };
const sprites = {
  player: { image: asset('creatures/hero/swordsman'), width: 1.25, height: 1.44 },
  guide: { image: asset('creatures/townsfolk/guide'), width: 1.35, height: 1.35 },
  fight: { image: asset('creatures/species/chicken') + BESTIARY_ART_REVISION, width: .98, height: .98 },
  gather: { image: asset('world/tree-tree'), width: 2.24, height: 2.54 },
  bank: { image: asset('creatures/townsfolk/banker'), width: 1.20, height: 1.20 },
};
const tree = sprites.gather.image;
const stump = asset('world/stump-tree');
const spriteList = Object.values(sprites);
for (const [kind, tile] of Object.entries(TARGETS)) {
  sprites[kind].x = tile.x + .5;
  sprites[kind].z = tile.z + .5;
}

const keys = new Set();
const keySteps = {
  arrowleft: [-1, 0], a: [-1, 0],
  arrowright: [1, 0], d: [1, 0],
  arrowup: [0, -1], w: [0, -1],
  arrowdown: [0, 1], s: [0, 1],
};
let renderer, swingAt = -1000, swingTarget, frameTime = 0, lost = false;
let resizePending = false;
const CAMERA_LEAD = 1.8;
let cameraX = START.x + .5, cameraZ = START.z + .5 - CAMERA_LEAD;
const pins = {};
const floating = [];
const destination = { x: 0, z: 0, size: .95 };
const destinationRing = [destination];
const spritesWithoutChicken = spriteList.filter((sprite) => sprite !== sprites.fight);
let showDestination = false;

const session = new PreviewSession();
let game;
function onEvent(type, data) {
  if (type === 'change') syncHud();
  if (type === 'dialog') showDialog(data);
  if (type === 'complete') byId('notice').textContent = 'Field journal complete. You’re free to keep exploring!';
  if (type === 'swing') { swingAt = frameTime; swingTarget = data; }
  if (type === 'hit') {
    const el = document.createElement('span');
    el.className = 'floating-hit';
    el.dataset.kind = data.kind;
    el.textContent = data.text;
    markers.append(el);
    floating.push({ el, kind: data.kind, at: frameTime });
  }
  if (type === 'notice') byId('notice').textContent = data;
}

async function resume() {
  keys.clear();
  if (!await session.verify()) return;
  game ??= new PreviewArea(onEvent);
  loop.invalidate();
}

function attempt(kind) {
  if (!session.ready || dialog.open || lost) return;
  showDestination = false;
  game.approach(kind);
}

function syncHud() {
  for (const kind of Object.keys(TARGETS)) {
    byId(`objective-${kind}`).classList.toggle('is-done', game.done.has(kind));
  }
  for (const [item, count] of Object.entries(game.inventory)) byId(`count-${item}`).textContent = count;
  byId('health-fill').style.width = `${100 * game.health / MAX_HEALTH}%`;
  byId('health-value').textContent = `${game.health}/${MAX_HEALTH}`;
}

function showDialog(kind) {
  keys.clear();
  byId('panel-title').textContent = TARGETS[kind].name;
  const buttons = byId('panel-actions');
  buttons.replaceChildren();
  const text = byId('panel-text');
  if (kind === 'guide') {
    text.textContent = 'Welcome to Kampong Glam! Follow the field journal to try a fight, gather a log and stash your finds at the bank. Your health is full. Progress in this preview lasts until you leave or reload.';
    buttons.append(makeButton('Back to the plaza', () => dialog.close()));
  } else {
    const stored = Object.entries(game.bank).filter(([, count]) => count)
      .map(([item, count]) => `${count} ${count === 1 && item !== 'coins' ? itemNames[item].slice(0, -1) : itemNames[item]}`);
    text.textContent = stored.length ? `Stored here: ${stored.join(', ')}.` : 'Your bank is empty. Deposit coins, logs and feathers from your satchel.';
    const deposit = makeButton('Deposit satchel', () => transfer(true));
    const withdraw = makeButton('Withdraw all', () => transfer(false));
    deposit.disabled = !Object.values(game.inventory).some(Boolean);
    withdraw.disabled = !Object.values(game.bank).some(Boolean);
    buttons.append(deposit, withdraw);
  }
  if (!dialog.open) dialog.showModal();
}

function transfer(deposit) {
  if (!session.ready) return;
  game.transfer(deposit);
  showDialog('bank');
  const buttons = byId('panel-actions');
  (buttons.querySelector('button:not(:disabled)') || byId('panel-close')).focus();
}

function makeButton(label, click) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', click);
  return button;
}

function installInput() {
  for (const [kind, label] of Object.entries(actions)) {
    const marker = makeButton(label, () => attempt(kind));
    marker.className = 'world-marker';
    marker.dataset.kind = kind;
    marker.title = TARGETS[kind].name;
    marker.setAttribute('aria-label', `${label}: ${TARGETS[kind].name}`);
    markers.append(marker);
    pins[kind] = marker;
    byId(`objective-${kind}`).addEventListener('click', () => attempt(kind));
  }
  canvas.addEventListener('click', (event) => {
    if (!session.ready || lost || dialog.open) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    const target = pickActor(x, y);
    if (target) return attempt(target);
    const hit = renderer.groundAt(x, y);
    if (!hit) return;
    const tile = { x: Math.floor(hit.x), z: Math.floor(hit.z) };
    if (game.walk(tile.x, tile.z)) {
      destination.x = tile.x + .5;
      destination.z = tile.z + .5;
      showDestination = true;
    }
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (!session.ready || !keySteps[key] || dialog.open || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    keys.add(key);
    if (!event.repeat) moveWithKeys(true);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
  window.addEventListener('resize', () => { resizePending = true; loop.invalidate(); });
}

function moveWithKeys(interrupt = false) {
  if (dialog.open || !keys.size || (!interrupt && (game.step || game.path.length))) return;
  let dx = 0, dz = 0;
  for (const key of keys) {
    const [x, z] = keySteps[key];
    dx += x;
    dz += z;
  }
  const tile = game.step || game.player.tile;
  if ((dx || dz) && game.walk(tile.x + Math.sign(dx), tile.z + Math.sign(dz))) showDestination = false;
}

function pickActor(x, y) {
  let picked, front = -Infinity;
  for (const kind of Object.keys(TARGETS)) {
    if (kind === 'fight' && !game.chickenHealth) continue;
    const sprite = sprites[kind], p = renderer.project(sprite.x, 0, sprite.z);
    if (Math.abs(x - p.x) <= .40 * sprite.width * renderer.pixelsPerTile
        && y <= p.y && y >= p.y - .87 * sprite.height * renderer.pixelsPerTile && p.y > front) {
      picked = kind;
      front = p.y;
    }
  }
  return picked;
}

function place(el, x, y) {
  el.style.left = `${Math.round(x)}px`;
  el.style.top = `${Math.round(y)}px`;
}

function positionOverlays(time) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  for (const [kind, marker] of Object.entries(pins)) {
    const sprite = sprites[kind];
    const p = renderer.project(sprite.x, sprite.y || 0, sprite.z);
    const y = p.y - sprite.height * renderer.pixelsPerTile - 8;
    marker.hidden = (kind === 'fight' && !game.chickenHealth) || p.x < 36 || p.x > w - 36 || y < 44 || y > h - 24;
    if (!marker.hidden) place(marker, p.x, y);
  }
  for (let i = floating.length - 1; i >= 0; i--) {
    const { el, kind, at } = floating[i];
    const life = (time - at) / 780;
    if (life >= 1) { el.remove(); floating.splice(i, 1); continue; }
    const sprite = sprites[kind];
    const p = renderer.project(sprite.x, .65, sprite.z);
    place(el, p.x, p.y - 34 * life);
    el.style.opacity = Math.min(1, 2 * (1 - life));
  }
}

function animateSprites(time) {
  const player = game.player, hero = sprites.player;
  const swing = Math.max(0, 1 - (time - swingAt) / 240);
  const target = sprites[swingTarget];
  hero.x = player.x;
  hero.z = player.z;
  if (swing && target) {
    hero.x += (target.x - player.x) * .24 * swing;
    hero.z += (target.z - player.z) * .24 * swing;
  }
  hero.flip = player.flip;
  hero.y = .04 + (game.step ? .09 * Math.abs(Math.sin(time / 55)) : .01 * Math.sin(time / 240));
  sprites.fight.y = .04 + (swingTarget === 'fight' ? swing * .14 : 0) + .035 * Math.abs(Math.sin(time / 210));
  const rainTree = sprites.gather;
  rainTree.image = game.treeBackAt ? stump : tree;
  rainTree.width = game.treeBackAt ? 1.05 : 2.24;
  rainTree.height = game.treeBackAt ? .84 : 2.54;
}

function frame(time, delta) {
  if (!session.ready) return;
  if (!renderer) {
    try { setupRenderer(); }
    catch (cause) {
      console.error(cause);
      unavailable('The 3D preview couldn’t start. Try a browser with WebGL support.');
      return;
    }
  }
  if (resizePending) { renderer.resize(); resizePending = false; }
  const dt = Math.min(delta, 60);
  frameTime = time;
  moveWithKeys();
  game.update(dt, time);
  animateSprites(time);
  const ease = 1 - Math.exp(-dt / 190);
  cameraX += (game.player.x - cameraX) * ease;
  cameraZ += (game.player.z - CAMERA_LEAD - cameraZ) * ease;
  renderer.setCamera(cameraX, cameraZ);
  showDestination &&= Boolean(game.step || game.path.length);
  renderer.render(game.chickenHealth ? spriteList : spritesWithoutChicken, time, showDestination ? destinationRing : undefined);
  positionOverlays(time);
}

function unavailable(message) {
  lost = true;
  loop.stop();
  error.textContent = message;
  error.hidden = false;
}

function setupRenderer() {
  renderer = new PreviewRenderer(canvas);
  const mesh = new MeshBuilder();
  buildScene(mesh);
  renderer.setScene(mesh);
  renderer.setZoom(.9);
  renderer.setCamera(cameraX, cameraZ);
  canvas.addEventListener('webglcontextlost', () => unavailable('The 3D renderer was interrupted. Reload the page to resume.'));
  installInput();
  syncHud();
}

const loop = new LoopController({
  onFrame: frame, wantsFrame: () => session.ready,
  onPause() { keys.clear(); session.pause(); },
  onResume: resume,
});
window.addEventListener('storage', (event) => {
  if (loop.active && (event.key === ACCOUNT_KEY || event.key === null)) resume();
});
useLoopController(loop);
loop.start();
