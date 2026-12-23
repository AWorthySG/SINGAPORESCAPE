// All coordinates stay in the same local space as the sprite. Facing, camera
// zoom, the body sway and even the death tumble are applied by its caller.
import { battleBarFoe } from '../game/battleFocus.js';
import { TICK_MS } from '../config.js';
import { ARMOUR, WEAPON, SOURCE } from '../game/bossPartRules.js';
import { BOSS_ANCHORS_AK } from './bossAnchorsAK.js';
import { BOSS_ANCHORS_LZ } from './bossAnchorsLZ.js';
import { BOSS_PAINT_ANCHORS } from './bossPaintAnchors.js';
import { BOSS_BREAK_STYLES } from './bossBreakStyles.js';
import { SUMMIT_JOINTS } from './summitJoints.js';

const field = { cross: ['#54e6ff', 'water'], ring: ['#a5faff', 'glass'], meteors: ['#ffa058', 'fire'],
  quake: ['#ffcc83', 'plate'], chase: ['#beacff', 'spark'] };
const fallback = ['#ffca64', 'buck', 'hide', 'bone', 'spark'];

// Champions and provisional species pictures can share art. Give those a
// location by anatomy until an individual drawing is available.
function speciesAnchor(name, index) {
  if (/fang|jaw|tongue|beak|bill|mandible|maw|snout/i.test(name)) return ['head', 69, 47, 12, 9];
  if (/tail|fin|wing/i.test(name)) return ['tail', 24, 48, 14, 12];
  if (/leg|feet|flipper|root|paw|talon/i.test(name)) return ['front_near', 59, 80, 12, 10];
  if (/horn|skull|feeler|bloom|crown/i.test(name)) return ['head', 55, 26, 13, 10];
  if (index === ARMOUR) return ['base', 40, 57, 15, 13];
  if (index === WEAPON) return ['limb', 72, 62, 13, 12];
  return ['head', 51, 41, 11, 10];
}

const frames = new WeakMap();
export function preparePartArt(game, npc, plan) {
  if (!plan) return null;
  const active = plan.active != null && npc.alive && battleBarFoe(game) === npc ? plan.active : null;
  if (active == null && !plan.count) return null;
  let art = frames.get(plan);
  if (!art) {
    const id = npc.def.fieldParent || npc.npcId;
    const style = BOSS_BREAK_STYLES[id] || fallback;
    const aspect = npc.def.fieldParent && field[npc.def.ability?.hazards?.[0]];
    const marks = plan.parts.map((part, i) => ({
      part, index: i, fallback: speciesAnchor(part.name, i),
      material: i === SOURCE && aspect ? aspect[1] : style[i + 2],
      colour: i === SOURCE && aspect ? aspect[0] : style[0],
    }));
    art = { marks, style, plan };
    frames.set(plan, art);
  }
  const now = game.playMs ?? (game.tickCount || 0) * TICK_MS;
  art.active = active;
  art.alive = npc.alive;
  art.sinceBreak = Infinity;
  for (const m of art.marks) {
    m.selected = m.index === active;
    const elapsed = m.part.hitAt == null ? Infinity : Math.max(0, now - m.part.hitAt);
    const delay = m.part.breakCue?.delay || 0;
    if (!npc.alive && m.finalDelay == null) m.finalDelay = Math.min(delay, elapsed);
    m.age = elapsed - (m.finalDelay ?? delay);
    // When the last arrow is still in flight, keep the sight on its
    // destination unless the player has already picked another target.
    if (m.age < 0 && art.active == null && battleBarFoe(game) === npc) {
      art.active = m.index;
      m.selected = true;
    }
    m.broken = m.part.broken && m.age >= 0;
    m.visible = m.broken || m.selected;
    if (m.broken && m.age < art.sinceBreak) {
      art.sinceBreak = m.age;
      art.last = m.index;
    }
  }
  return art;
}

// Resolve the file actually being drawn. A lair can have its own painting
// while another variant uses a tinted parent rig. Never reuse a poised centre.
export function placeParts(art, id, rigged, x, y, w, h) {
  const table = rigged ? BOSS_ANCHORS_AK[id] || BOSS_ANCHORS_LZ[id] : BOSS_PAINT_ANCHORS[id];
  for (const m of art.marks) {
    const a = SUMMIT_JOINTS[id]?.[m.index + 2] || table?.[m.index] || m.fallback;
    const i = typeof a[0] === 'string' ? 1 : 0;
    m.layer = i ? a[0] : null;
    m.x = m.homeX = x + w * a[i] / 100;
    m.y = m.homeY = y + h * a[i + 1] / 100;
    m.altX = a[i + 4] == null ? m.x : x + w * a[i + 4] / 100;
    m.altY = a[i + 5] == null ? m.y : y + h * a[i + 5] / 100;
    m.rx = Math.max(1.8, w * a[i + 2] / 100);
    m.ry = Math.max(1.8, h * a[i + 3] / 100);
    m.angle = 0;
  }
  return art.marks;
}

// Receive the exact matrix used to paint the joint, including carry between
// attack poses. Several distinct targets may be on the same moving layer.
export function poseLayer(marks, layer, alternate, a, b, c, d, e, f) {
  for (const m of marks) if (m.visible && m.layer === layer) {
    const x = alternate ? m.altX : m.homeX, y = alternate ? m.altY : m.homeY;
    m.x = a * x + c * y + e;
    m.y = b * x + d * y + f;
    m.angle = Math.atan2(b, a);
    const size = Math.hypot(a, b);
    m.rx *= size;
    m.ry *= size;
  }
}

// Read from the original coordinates every time. Puppet heads, tails and
// limbs are laid over the body and the last piece drawn wins at overlaps.
export function posePiece(marks, x, y, w, h, dx, dy, stretch = 1) {
  for (const m of marks) if (m.visible && m.homeX >= x && m.homeX < x + w && m.homeY >= y && m.homeY < y + h) {
    m.x = m.homeX + dx;
    m.y = m.homeY + dy + (m.homeY - y - h) * (stretch - 1);
    m.ry *= stretch;
  }
}

// The feet are the pivot. A heavy shell collapses, a bird loses lift, a
// coiled serpent twists away. No extra screen shake or change to hit timing.
export function breakPose(c, art, quiet) {
  const marks = art.marks;
  if (marks[ARMOUR].broken) {
    c.scale(1.015, .958);
    c.rotate(art.style[1] === 'twist' ? -.046 : .024);
  }
  if (quiet || !art.alive || !(art.sinceBreak < 400)) return;
  const k = art.sinceBreak / 400;
  const beat = Math.sin(Math.PI * Math.sqrt(k)) * (1 - k * .55);
  const force = beat * (art.last === ARMOUR ? 1 : .82);
  switch (art.style[1]) {
    case 'crumple': c.scale(1 + .055 * force, 1 - .14 * force); c.rotate(.07 * force); break;
    case 'twist': c.translate(-1.6 * force, 0); c.rotate(-.21 * force); break;
    case 'flick': c.translate(-3.2 * force, 0); c.rotate(.15 * force * Math.cos(6 * k)); break;
    case 'flutter': c.translate(0, 3 * force); c.rotate(.16 * force * Math.sin(13 * k)); break;
    case 'reel': c.translate(-2.5 * force, force); c.rotate(-.15 * force * Math.cos(5 * k)); break;
    default: c.translate(-1.8 * force, -2.4 * force); c.rotate(-.12 * force);
  }
}
