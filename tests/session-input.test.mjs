import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Input } from '../src/engine/input.js';
import { Game } from '../src/game/game.js';
import { NPC } from '../src/game/npc.js';
import { NpcIndex } from '../src/game/npcindex.js';

function surface() {
  const handlers = {};
  return {
    addEventListener(type, fn) { handlers[type] = fn; },
    emit(type, fields) { handlers[type]({ type, ...fields }); },
  };
}

test('mouse bursts share a paint and bounds, while shortcuts and clicks take the latest position immediately', () => {
  const win = surface(), canvas = surface(), frames = [];
  const oldWindow = globalThis.window, oldRAF = globalThis.requestAnimationFrame;
  let left = 5, reads = 0;
  canvas.getBoundingClientRect = () => { reads++; return { left, top: 3 }; };
  globalThis.window = win;
  globalThis.requestAnimationFrame = fn => frames.push(fn);
  try {
    const input = new Input(canvas), moves = [], hits = [];
    input.onMove((x, y) => moves.push([x, y]));
    input.onLeftClick((x, y) => hits.push([x, y]));
    const aim = {
      input, world: {}, currentAbilities: () => [{ key: 'z', groundAim: true }],
      camera: { screenToTile: (x, y) => [x, y] }, foeNearSpot: () => true,
      aimSkillAt: (_, tile) => hits.push(tile),
    };
    input.onKey(e => Game.prototype.activateAbilityKey.call(aim, e.key));
    canvas.emit('mouseenter', { clientX: 12, clientY: 10 });
    for (let x = 12; x <= 45; x++) canvas.emit('mousemove', { clientX: x, clientY: 10 });
    assert.equal(frames.length, 1);
    assert.equal(reads, 0);
    frames.shift()();
    canvas.emit('mousemove', { clientX: 50, clientY: 11 });
    frames.shift()();
    assert.deepEqual(moves, [[40, 7], [45, 8]]);
    assert.equal(reads, 1);
    left = 10;
    win.emit('scroll');
    frames.shift()();
    assert.deepEqual(moves.at(-1), [40, 8]);
    canvas.emit('mousemove', { clientX: 71, clientY: 18 });
    left = 20;
    win.emit('keydown', { key: 'z' });
    left = 25;
    canvas.emit('mousedown', { clientX: 84, clientY: 23, button: 0, timeStamp: 55 });
    assert.deepEqual(hits, [[51, 15], [59, 20]]);
    frames.shift()();
    assert.deepEqual([input.mx, input.my], [59, 20]);
    assert.equal(moves.length, 3, 'a queued move cannot undo a newer click');
  } finally {
    if (oldWindow === undefined) delete globalThis.window;
    else globalThis.window = oldWindow;
    if (oldRAF === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = oldRAF;
  }
});

test('stationary prompts follow node levels, regrowth, nearby actors and explicit selection changes', () => {
  const g = Object.create(Game.prototype), labels = [];
  g.player = { x: 8, y: 6, fx: 8, fy: 6, alive: true, facing: { dx: 1, dy: 0 } };
  const rock = { x: 9, y: 6, def: { skill: 'mining', type: 'rock', level: 5, verb: 'Mine', name: 'Ore' } };
  const foe = new NPC('goblin', 15, 6, 0, {});
  g.world = { objects: [rock], objectsIn: () => [rock], objectAt: () => rock };
  g._npcIndex = new NpcIndex([foe]);
  let level = 4;
  g.skills = { level: () => level };
  g.attackRange = () => 2;
  g.ui = { setHoverText() {}, setInteractLabel: label => labels.push(label) };
  for (let i = 0; i < 12; i++) g.updateHover(true);
  assert.equal(labels.length, 1);
  assert.equal(labels[0][3], true);
  level++;
  g.updateHover(true);
  assert.equal(labels.at(-1)[3], false);
  rock.depleted = true;
  g.updateHover(true);
  assert.equal(g.interactTarget, null);
  rock.depleted = false;
  g.updateHover(true);
  assert.equal(g.interactTarget.ref, rock);
  foe.x = 7;
  g.updateHover(true);
  assert.equal(g.interactTarget.ref, rock, 'facing the rock breaks a distance tie');
  g.player.facing.dx = -1;
  g.updateHover(true);
  assert.equal(g.interactTarget.ref, foe);
  g.worldSelection = { kind: 'obj', ref: rock };
  g.updateHover(true);
  assert.equal(g.interactTarget.ref, rock);
  rock.depleted = true;
  g.updateHover(true);
  assert.equal(g.worldSelection, null);
  assert.equal(g.interactTarget.ref, foe);
  g.updateHover(true);
  foe.x = 16;
  g.updateHover(true);
  assert.equal(g.interactTarget, null);
  foe.x = 7;
  let chosen;
  g.defaultNpcAction = npc => { chosen = npc; };
  g.interact();
  assert.equal(chosen, foe, 'a direct interaction always evaluates the live world');
});
