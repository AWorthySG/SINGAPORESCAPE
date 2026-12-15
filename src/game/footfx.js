import { TILE } from '../config.js';
import { TERRAIN } from '../data/world.js';
import { leafArt } from '../render/fxart.js';
import { weatherAt, regionWeather } from '../render/weather.js';
import { footstepCue } from '../audio/spatial.js';
import { GroundMarks, stepMarks } from './groundmarks.js';
import { Particle, initParticle } from '../render/particle.js';

// Little reactions to the player moving through the world, made from the game's
// own particles (so they share its cap): dust kicked up at your feet as you run
// or turn sharply, and leaves shaken loose from trees you pass beneath. Purely
// cosmetic and off in low graphics. Footstep audio also follows the gait.

// Dust colours per ground: sandy on sand, pale on paths and paving, a soft
// grey-green on grass. Water throws none.
const DUST = {
  [TERRAIN.SAND]: '#e9d7ad', [TERRAIN.PATH]: '#e2cfa8', [TERRAIN.STONE]: '#ddd5c6', [TERRAIN.WOOD]: '#cfb48e',
  [TERRAIN.GRASS]: '#c9d9b4', [TERRAIN.DARKGRASS]: '#bccfa8',
};
const SKY = { rain: 0, storm: 0, flash: 0 };   // reused: the forecast read on each step
const LEAF_CHANCE = 0.3;   // per tile stepped beside a tree

// Its own little random source, so these cosmetic rolls never shift the game's
// Math.random sequence (fights and drops stay exactly as they were).
let seed = 0x9e3779b9;
function rnd() {
  seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
  return (seed >>> 0) / 4294967296;
}

/** Call once a frame: watches the player's steps and turns. State lives on `st`. */
export function footFx(game, st) {
  const p = game.player;
  // walkPhase advances with travel, including the frame a last step lands.
  // Reading it separately from the particles keeps audio on low graphics.
  const stepped = Math.floor(p.walkPhase + 1e-9) > Math.floor((st.phase ?? p.walkPhase) + 1e-9);
  st.phase = p.walkPhase;
  // Footprints and water rings (groundmarks.js). Prints stay in low graphics
  // (they are still pictures); the rings and splashes do not.
  const marks = game.groundMarks || (game.groundMarks = new GroundMarks());
  if (p.alive && stepped) {
    // The ground decides the step (spatial.js); rain, where the sky has any, makes it wet.
    const rain = typeof game.playMs === 'number' ? regionWeather(game.currentZoneName, weatherAt(game.playMs, SKY)).rain : 0;
    const terrain = game.world.boardwalkAt?.(p.x, p.y) ? TERRAIN.WOOD : game.world.terrainAt(p.x, p.y);
    const cue = footstepCue(terrain, rain);
    if (cue) game.bus.emit('sfx', cue);
    const wet = stepMarks(game.world, marks, p, st.fx ?? p.x, st.fy ?? p.y, game.playMs || 0, { ripples: !game.lowFx });
    if (wet && !game.lowFx) splash(game, p);
  }
  st.fx = p.x; st.fy = p.y;
  if (game.lowFx || !p.alive) { st.tile = -1; return; }
  monsterMarks(game, marks, p, st);
  const c = p.renderCenter();
  // A running footstep raises a small puff behind the player.
  if (stepped && p.running && p.moving) dust(game, c.x - (p.facing?.dx || 0) * 6, c.y + 13, 2);
  // A sharp turn (the sprite's turn-around just started): a bigger scuff.
  if (p.turnT > (st.turn || 0) && p.moving) dust(game, c.x, c.y + 13, 4);
  st.turn = p.turnT;
  // Each new tile beside a tree may shake a leaf or two loose (and rustle it).
  const tile = p.y * game.world.width + p.x;
  if (tile !== st.tile) {
    st.tile = tile;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const o = game.world.objectAt(p.x + dx, p.y + dy);
      if (!o || o.def.type !== 'tree' || o.depleted || rnd() > LEAF_CHANCE) continue;
      game.world.shake(o, Math.max(o.shakeT || 0, 140));
      const n = 1 + (rnd() < 0.4 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const autumn = rnd() < 0.25;
        const leaf = mote(game, o.x * TILE + TILE / 2 + (rnd() - 0.5) * 22, o.y * TILE - 8 - rnd() * 10,
          (rnd() - 0.5) * 0.02, 0.014 + rnd() * 0.01, 0,
          2000, 1.6 + rnd() * 0.8, autumn ? '#e0a63a' : '#5fb05a', false, leafArt(o, autumn, i));
        leaf.shape = 'leaf'; leaf.rot = rnd() * 6.28; leaf.spin = (rnd() - 0.5) * 0.006; leaf.sway = rnd() * 6.28;
        game._pushParticle(leaf);
      }
      return;   // one tree per step is plenty
    }
  }
}

// Every particle is one record shape (render/particle.js), recycled through
// the game's pool when it has one; the rolls above keep their order.
function mote(game, x, y, vx, vy, g, life, size, color, add, art) {
  return game._impacts ? game._impacts.mote(x, y, vx, vy, g, life, size, color, add, art)
    : initParticle(new Particle(), x, y, vx, vy, g, life, size, color, add, art);
}

function dust(game, x, y, n) {
  const t = game.world.terrainAt(game.player.x, game.player.y);
  const color = DUST[t];
  if (!color) return;
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, s = 0.006 + rnd() * 0.014;
    const p = mote(game, x + Math.cos(a) * 3, y, Math.cos(a) * s, -0.008 - rnd() * 0.01, 0.00001,
      340 + rnd() * 120, 1.8 + rnd() * 1.4, color, false, n >= 4 ? 'dust_m' : 'dust_s');
    p.maxLife = 460; p.drag = 0.97;
    game._pushParticle(p);
  }
}

// A few drops thrown up round the feet when a step lands in the water.
function splash(game, who) {
  const c = who.renderCenter();
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + (rnd() - 0.5) * 2.2, v = 0.03 + rnd() * 0.03;
    const p = mote(game, c.x + (rnd() - 0.5) * 8, c.y + 12, Math.cos(a) * v, Math.sin(a) * v, 0.00022,
      320 + rnd() * 120, 1.3 + rnd() * 0.8, '#e6f5fb', false);
    p.maxLife = 440;
    game._pushParticle(p);
  }
}

// Others walking near you mark the ground too: big monsters leave prints in
// sand and mud, and anyone stepping by the water rings it. Only those within a
// few screens' reach, and only on the frame a step lands, so it stays cheap.
const MARK_RADIUS = 12;
// Each walker's last step is kept here, off the monster itself: monsters keep
// one fixed shape from the moment they are made (tests/crowdlogic.test.mjs).
// A record counts only if it was seen in the circle on the call before (its
// `call` stamp), which is the same as forgetting everyone who left it, without
// a WeakMap delete for each of the hundreds of monsters outside it every frame
// (that was most of this function's cost, itself 10-20% of the game's own
// frame work in a crowd).
const lastStep = new WeakMap();
function monsterMarks(game, marks, p, st) {
  const call = st.markCall = (st.markCall || 0) + 1;
  const list = game._npcsAround ? game._npcsAround() : game.npcs || [];
  for (const n of list) {
    if (!n.alive || Math.abs(n.x - p.x) > MARK_RADIUS || Math.abs(n.y - p.y) > MARK_RADIUS) continue;
    const s = lastStep.get(n);
    if (!s || s.call !== call - 1) {   // new to the circle (or back in it): watch from here
      if (s) { s.phase = n.walkPhase; s.x = n.x; s.y = n.y; s.call = call; }
      else lastStep.set(n, { phase: n.walkPhase, x: n.x, y: n.y, call });
      continue;
    }
    s.call = call;
    const was = s.phase;
    s.phase = n.walkPhase;
    if (Math.floor(n.walkPhase + 1e-9) <= Math.floor(was + 1e-9)) { s.x = n.x; s.y = n.y; continue; }
    stepMarks(game.world, marks, n, s.x, s.y, game.playMs || 0, { prints: (n.def?.scale || 1) >= 1.25 });
    s.x = n.x; s.y = n.y;
  }
}
