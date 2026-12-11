import { findPath } from '../engine/pathfinding.js';
import { isSceneryBlocked } from './scene.js';

export const START = { x: 58, z: 55 };
export const MAX_HEALTH = 12;
export const TARGETS = {
  guide: { name: 'Kampung Guide', x: 56, z: 53 },
  fight: { name: 'Kampung Chicken', x: 60, z: 59 },
  gather: { name: 'Rain Tree', x: 62, z: 56 },
  bank: { name: 'Bank of Singapore', x: 52, z: 51 },
};

const MIN_X = 47, MAX_X = 69, MIN_Z = 46, MAX_Z = 64;
const GRID = {
  width: MAX_X + 1,
  height: MAX_Z + 1,
  isBlocked(x, z) {
    return x < MIN_X || x > MAX_X || z < MIN_Z || z > MAX_Z
      || isSceneryBlocked(x, z)
      || Object.values(TARGETS).some((target) => target.x === x && target.z === z);
  },
};
const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z));

export class PreviewArea {
  constructor(emit) {
    this.emit = emit;
    this.player = { x: START.x + .5, z: START.z + .5, tile: START, flip: false };
    this.health = MAX_HEALTH;
    this.chickenHealth = 6;
    this.chickenBackAt = 0;
    this.treeBackAt = 0;
    this.inventory = { coins: 0, logs: 0, feathers: 0 };
    this.bank = { coins: 0, logs: 0, feathers: 0 };
    this.done = new Set();
    this.path = [];
    this.step = null;
    this.target = null;
    this.action = null;
  }

  walk(x, z, target = null) {
    const goal = { x, z };
    const start = this.step || this.player.tile;
    const route = findPath(GRID, { x: start.x, y: start.z }, { x, y: z }, { reachAdjacent: Boolean(target) });
    if (!route.length && dist(start, goal) > (target ? 1 : 0)) return false;
    this.path = route.map(({ x, y }) => ({ x, z: y }));
    this.target = target;
    this.action = null;
    return true;
  }

  approach(kind) {
    const target = TARGETS[kind];
    if (kind === 'fight' && !this.chickenHealth) return this.say('The chicken will return shortly.');
    if (kind === 'gather' && this.treeBackAt) return this.say('Give the rain tree a few seconds to grow back.');
    if (!this.walk(target.x, target.z, kind)) this.say('That spot is out of reach.');
    else if (this.step || this.path.length) this.say(`Heading to ${target.name}.`);
  }

  update(dt, time) {
    if (this.chickenBackAt && time >= this.chickenBackAt) {
      this.chickenBackAt = 0;
      this.chickenHealth = 6;
    }
    if (this.treeBackAt && time >= this.treeBackAt) this.treeBackAt = 0;
    if (!this.step) this.step = this.path.shift() || null;
    if (this.step) this.move(dt);
    if (!this.step && !this.path.length && this.target) {
      const kind = this.target;
      this.target = null;
      this.arrive(kind, time);
    }
    if (this.action && time >= this.action.at) this.act(time);
  }

  move(dt) {
    const player = this.player;
    const dx = this.step.x + .5 - player.x;
    const dz = this.step.z + .5 - player.z;
    const distance = Math.hypot(dx, dz), travel = dt * .0052;
    if (Math.abs(dx) + Math.abs(dz) > .001) player.flip = dx - dz * .46 < 0;
    if (distance <= travel) {
      player.x = this.step.x + .5;
      player.z = this.step.z + .5;
      player.tile = this.step;
      this.step = null;
    } else {
      player.x += dx * travel / distance;
      player.z += dz * travel / distance;
    }
  }

  arrive(kind, time) {
    const target = TARGETS[kind];
    const player = this.player;
    player.flip = target.x + .5 - player.x - (target.z + .5 - player.z) * .46 < 0;
    if (kind === 'guide') {
      this.complete(kind);
      this.health = MAX_HEALTH;
      this.emit('change');
      this.emit('dialog', kind);
    } else if (kind === 'bank') {
      this.emit('dialog', kind);
    } else if (kind === 'fight' && this.chickenHealth) {
      this.action = { kind, at: time + 160 };
      this.say('Fighting the kampung chicken.');
    } else if (kind === 'gather' && !this.treeBackAt) {
      this.action = { kind, at: time + 850 };
      this.say('Chopping the rain tree…');
      this.emit('swing', kind);
    }
  }

  act(time) {
    if (this.action.kind === 'gather') {
      this.action = null;
      this.treeBackAt = time + 5000;
      this.inventory.logs += 1;
      this.complete('gather');
      this.emit('hit', { kind: 'gather', text: '+1 log' });
      this.say('You gathered a log.');
      return;
    }
    this.chickenHealth -= 2;
    this.emit('swing', 'fight');
    this.emit('hit', { kind: 'fight', text: '−2' });
    if (!this.chickenHealth) {
      this.chickenBackAt = time + 4500;
      this.inventory.coins += 3;
      this.inventory.feathers += 2;
      this.action = null;
      this.complete('fight');
      this.say('Chicken defeated. You picked up 3 coins and 2 feathers.');
    } else {
      this.health -= 1;
      this.action.at = time + 550;
      if (this.health === 0) {
        this.player = { x: START.x + .5, z: START.z + .5, tile: START, flip: false };
        this.health = MAX_HEALTH;
        this.chickenHealth = 6;
        this.action = null;
        this.say('You recovered in the plaza. Your satchel is with you.');
      }
      this.emit('change');
    }
  }

  transfer(deposit) {
    const from = deposit ? this.inventory : this.bank;
    const to = deposit ? this.bank : this.inventory;
    if (!Object.values(from).some(Boolean)) {
      this.say(deposit ? 'Your satchel is empty.' : 'Your bank is empty.');
      return;
    }
    for (const item of Object.keys(from)) {
      to[item] += from[item];
      from[item] = 0;
    }
    if (deposit) this.complete('bank');
    else this.emit('change');
    this.say(deposit ? 'Your items are safe in the bank.' : 'You moved your items back to your satchel.');
  }

  complete(kind) {
    const wasComplete = this.done.size === Object.keys(TARGETS).length;
    this.done.add(kind);
    this.emit('change');
    if (!wasComplete && this.done.size === Object.keys(TARGETS).length) this.emit('complete');
  }

  say(text) { this.emit('notice', text); }
}
