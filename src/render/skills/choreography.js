// Angles in the class sheets are degrees and distances are in hero pixels.
// Each row is [phase, forward shift, knee dip, lean, primary arm, wrist,
// extension, far arm, far wrist, far extension, stride]. Omitted values are
// zero. The two ends are always at rest. Phase 1 is first contact. The clip
// supplies its real release markers, even when the far hand leads.
import { moves as melee } from './melee.js';
import { moves as ranged } from './ranged.js';
import { moves as island } from './island.js';
import { moves as city } from './city.js';
import { ABILITY_BY_ID } from '../../data/abilities.js';

const moves = { ...melee, ...ranged, ...island, ...city };
const rest = [0], end = [2];
const rad = Math.PI / 180;
const smooth = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// Shared equipment and guard actions aren't a class's own C or B.
const extra = {
  arena_guard: [[.45,-1,1.4,-4,16,-8,-1,24],[.86,.8,2.7,6,45,-19,-2,57],[1.33,-1.1,2.3,3,35,-12,-1,51],[1.65,-.4,1,1,20,-6,0,35]],
  aworthy_resolve: [[.42,-1,2,5,12,-10,-2,16],[.92,.5,-.7,-7,61,-32,1,49],[1.38,1,0,-2,38,-8,2,28]],
  weapon_special: [[.64,-2.4,2,-7,15,-17,-1,10],[1,2,.5,7,-4,10,2,-8],[1.42,.7,1,3,-12,12]],
};

export function skillMotion(cls, id) {
  const ability = ABILITY_BY_ID[id];
  if (!ability || ability.setSkill) return extra[id];
  return moves[cls || ability.cls]?.[ability.alternate ? 'T' : ability.key];
}

// Stretch the preparation and return stroke independently. Place the end
// of a dual combination just past contact, leaving time to return to guard.
function actionPhase(u, hits) {
  if (!hits?.length) return u * 2;
  const first = Math.min(...hits), last = Math.max(...hits);
  if (u < first) return u / first;
  const extra = Math.min(.36, (last - first) * 1.25);
  if (u < last) return 1 + extra * (u - first) / (last - first);
  return 1 + extra + (1 - extra) * (u - last) / (1 - last);
}

// Let the underlying rig control exact projectile direction and string,
// muzzle and rod positions. Use separate envelopes for crossing hands.
function gripWeight(u, marker, shot) {
  if (marker == null) return 1;
  const gap = Math.abs(u - marker);
  return shot ? smooth((gap - .048) / .15) : .55 + .45 * smooth(gap / .14);
}

export function poseSkill(ch, keys, u, { weapon, calm }, clip = null, weight = 1, handWeight = 1) {
  if (!keys || !weight || u <= 0 || u >= 1) return;
  const phase = actionPhase(u, clip?.hits);
  let a = rest, b = end;
  for (const next of keys) {
    if (next[0] >= phase) { b = next; break; }
    a = next;
  }
  const mix = smooth((phase - a[0]) / (b[0] - a[0]));
  const strength = weight * (calm ? .24 : 1);
  const value = i => ((a[i] || 0) * (1 - mix) + (b[i] || 0) * mix) * strength;
  const shift = value(1);
  const step = value(10) || Math.max(-.8, Math.min(1.6, shift * .42));
  const dip = value(2);
  ch.bx += shift;
  ch.crouch += dip;
  ch.lean += value(3) * rad;
  if (!clip) ch.plant = Math.max(ch.plant, smooth(Math.min(phase, 2 - phase) / .36) * strength);
  if (!calm) {
    ch.step = Math.max(-1.35, Math.min(2.5, ch.step + step));
    // Plant for the hit. Pick up the lead toe on the way out and back.
    const toe = Math.abs(step) * Math.sin(Math.PI * phase) ** 2;
    ch.liftF = Math.max(ch.liftF, Math.min(2, toe * 1.35));
    if (!ch.liftF && shift > 1.5) ch.liftB = Math.max(ch.liftB, (shift - 1.5) * .45);
  }
  const hits = clip?.hits;
  const main = handWeight * gripWeight(u, hits?.[0], clip?.shot);
  const off = handWeight * gripWeight(u, hits?.[1] ?? hits?.[0], clip?.shot);
  const raise = value(4) * rad * main;
  if (!clip && weapon === 'longbow' && raise > 0) ch.bowLift += Math.min(1, raise * .88);
  else ch.raiseMain += raise;
  ch.wristMain += value(5) * rad * main;
  ch.extendMain += value(6) * main;
  ch.raiseOff += value(7) * rad * off;
  ch.wristOff += value(8) * rad * off;
  ch.extendOff += value(9) * off;
}
