import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TILE } from '../src/config.js';
import { getObject } from '../src/data/objects.js';
import { Camera } from '../src/engine/camera.js';
import { Game } from '../src/game/game.js';
import { CAMERA_ANGLES } from '../src/render/projection.js';
import { worldArtBox, worldArtMax } from '../src/render/sprites.js';

const centre = (tile) => (tile + .5) * TILE;
const object = (objId, x, y) => ({ objId, x, y, def: getObject(objId) });

function standIn(tilt = 0) {
  const camera = new Camera();
  camera.resize(720, 520, 1.35);
  camera.cx = centre(20);
  camera.cy = centre(20);
  camera.tilt = tilt;
  const objects = [];
  const npcs = [];
  const world = {
    relief: null,
    inBounds: (x, y) => x >= 0 && y >= 0 && x < 40 && y < 40,
    objectAt: (x, y) => objects.find((o) => o.x === x && o.y === y),
    objectsIn: (l, t, r, b) => objects.filter((o) => o.x >= l && o.x <= r && o.y >= t && o.y <= b),
  };
  const player = { x: 18, y: 22, alive: true, path: [], action: null };
  const game = Object.assign(Object.create(Game.prototype), {
    // The constructor's resting stick: a tap while steering is a second thumb (#1087).
    camera, world, player, ui: {}, playMs: 100, townMonuments: [], moveInput: { x: 0, y: 0 },
    nearbyNpcs: () => npcs,
  });
  return { game, camera, objects, npcs };
}

for (const tilt of [0, CAMERA_ANGLES.deep]) {
  test(`the ${tilt ? 'angled' : 'flat'} view can select the monument's crown and pray at its base`, () => {
    const { game, camera, objects } = standIn(tilt);
    const monument = object('shrine', 20, 20);
    objects.push(monument);
    game.townMonuments.push(monument);
    const base = camera.worldToScreen(centre(monument.x), centre(monument.y));
    const [width, height, foot] = worldArtMax(monument);
    // Picking measures the loaded painting. Headless, nothing loads and the
    // stand-in box is capped at twice its width, below the crown of the
    // narrower carved monument (#1014, #1015), so hand it a loaded picture
    // of the painting's own proportions.
    const hadImage = globalThis.Image;
    globalThis.Image = class { complete = true; naturalWidth = width; naturalHeight = height; addEventListener() {} };
    try { worldArtBox(monument, game.playMs); } finally {
      if (hadImage === undefined) delete globalThis.Image; else globalThis.Image = hadImage;
    }
    const x = base.x, y = base.y - (height - foot - 12) * camera.zoom;
    const ground = camera.screenToTile(x, y);
    const reach = tilt ? 6 : 1;
    assert.ok(ground.y + reach < monument.y, 'the crown reaches past neighbouring ground rows');

    game.onLeftClick(x, y);
    assert.equal(game.selectedWorldTarget()?.ref, monument);
    assert.deepEqual(game.player.path, [], 'selecting the artwork does not walk there');
    assert.equal(game.player.action, null, 'selecting does not start the action');
    let request;
    game.beginAction = (...args) => { request = args; };
    game.interact();
    assert.deepEqual(request, [{ type: 'pray', obj: monument }, { x: 20, y: 20 }, true]);
  });
}

test('a tap can follow a moving resident across columns and still select a neighbour directly', () => {
  const { game, camera, objects, npcs } = standIn();
  const npc = {
    npcId: 'villager', x: 19, y: 20, alive: true, def: {},
    renderCenter: () => ({ x: centre(19) + TILE * .75, y: centre(20) }),
  };
  npcs.push(npc);
  const head = camera.worldToScreen(npc.renderCenter().x, centre(20) - 19);
  assert.equal(camera.screenToTile(head.x, head.y).x, 20);
  game.onLeftClick(head.x, head.y);
  assert.deepEqual(game.selectedWorldTarget(), { kind: 'npc', ref: npc, at: 100, whileSteering: false });

  const bank = object('bank_booth', 20, 19);
  objects.push(bank);
  game.onLeftClick(head.x, head.y);
  assert.deepEqual(game.selectedWorldTarget(), { kind: 'obj', ref: bank, at: 100, whileSteering: false });
});

test('tapping the visible edge of a bank booth selects it from outside its tile', () => {
  const { game, camera, objects } = standIn();
  const bank = object('bank_booth', 20, 20);
  objects.push(bank);
  const p = camera.worldToScreen(centre(20) + 21, centre(20) - 10);
  assert.equal(camera.screenToTile(p.x, p.y).x, 21);
  game.onLeftClick(p.x, p.y);
  assert.equal(game.selectedWorldTarget()?.ref, bank);
});

test('a sign face opens directly, and the padded tap area yields to a workshop', () => {
  const { game, camera, objects } = standIn();
  const bench = object('fletching_bench', 20, 20);
  objects.push(bench);
  const base = camera.worldToScreen(centre(20), centre(20));
  let face = false;
  const opened = [];
  game.ui.readWayfindingAt = (_x, _y, faceOnly = false) => {
    if (faceOnly && !face) return false;
    opened.push(faceOnly ? 'face' : 'padding');
    return true;
  };

  game.onLeftClick(base.x, base.y);
  assert.equal(game.selectedWorldTarget()?.ref, bench);
  assert.deepEqual(opened, []);

  face = true;
  game.onLeftClick(base.x, base.y);
  assert.equal(game.selectedWorldTarget(), null);
  assert.deepEqual(opened, ['face']);

  face = false;
  const walk = camera.worldToScreen(centre(23), centre(20));
  game.onLeftClick(walk.x, walk.y);
  assert.equal(game.selectedWorldTarget(), null);
  assert.deepEqual(opened, ['face', 'padding']);
});
