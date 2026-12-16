import { CLASS_BY_ID } from '../data/classes.js';
import { NEIGHBOURHOOD_PROFESSIONS } from '../data/neighbourhoodProfessions.js';
import { drawEquippedArms } from './appearanceart.js';
import { heroLit, mascotLimbPaint } from './herolight.js';
import { heroCarry, heroWalk } from './motionkit.js';
import { drawCivilServantShirt, drawFisherVest } from './professionArt.js';

const images = new Map();
export const FISHER_FLIP_FLOP_ART = 'assets/icons/fisher-flip-flop.webp';
const FISHER_PATCH = { x: .19, y: .704, w: .62, h: .102 };
const CIVIL_POCKET = { cx: .807, cy: .744, w: .155, h: .048 };

/** The single-piece bodies have no limbs. Their matching portraits include hands and feet. */
export function mascotBodySrc(classId, rear = false) {
  return Object.hasOwn(CLASS_BY_ID, classId) ? `assets/creatures/hero/mascot/${classId}${rear ? '-back' : ''}.webp` : null;
}

// Repainted portraits and bodies share a fresh URL revision.
const neighbourhoodIds = new Set(NEIGHBOURHOOD_PROFESSIONS.map(({ id }) => id));
export const neighbourhoodArtRevision = (classId) => neighbourhoodIds.has(classId) ? 'baby-aworthling-outfits' : null;
const MASCOT_REVISIONS = { startup_founder: 'grey-hoodie', dancer: 'long-hair' };
// Long hair painted past the egg's sides widens a picture by this many pixels
// each side (the Dancer's, December 2026). Hands and feet still go where the
// egg itself puts them.
const MASCOT_SIDE_HAIR = { dancer: 18 };

function loadMascotImage(src) {
  if (!src || typeof Image === 'undefined') return null;
  if (!images.has(src)) {
    const img = new Image();
    const id = src.match(/mascot\/([a-z_]+?)(-back)?\.webp$/)?.[1];
    const revision = neighbourhoodArtRevision(id) || MASCOT_REVISIONS[id];
    img.src = revision ? `${src}?v=${revision}` : src;
    images.set(src, img);
  }
  return images.get(src);
}

export function loadMascotBody(classId, rear = false) {
  return loadMascotImage(mascotBodySrc(classId, rear));
}

export function mascotBodyImage(classId, rear = false) {
  const body = loadMascotBody(classId, rear);
  return body?.complete && body.naturalWidth ? body : null;
}

export function mascotFootImage(classId) {
  return classId === 'fisher' ? loadMascotImage(FISHER_FLIP_FLOP_ART) : null;
}

function paintFoot(ctx, x, y, angle, flipFlop, shadow) {
  if (flipFlop?.complete && flipFlop.naturalWidth) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    if (angle > 0) ctx.scale(-1, 1);
    ctx.drawImage(shadow ? flipFlop : heroLit(flipFlop), -4.8, -3.2, 9.6, 5.6);
    ctx.restore();
    return;
  }
  ctx.fillStyle = mascotLimbPaint(ctx, x, y, 1.95, shadow);
  ctx.strokeStyle = '#22304a';
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.ellipse(x, y, 4.15, 1.95, angle, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

export function drawMascotHero(ctx, body, opts, feet, face, rear = false, contact = null, torso = null) {
  const anim = opts.anim;
  const shadow = opts.shadow;
  const calm = opts.calm || anim?.calm;
  const time = opts.time || 0;
  const gait = opts.gait ?? (opts.moving ? { phase: time * .007, move: 1 } : undefined);
  const walk = heroWalk(gait, calm);
  const scale = Math.min(51 / body.naturalHeight, 49 / body.naturalWidth);
  const w = body.naturalWidth * scale, h = body.naturalHeight * scale;
  const egg = w - 2 * (MASCOT_SIDE_HAIR[opts.jobClass] || 0) * scale;
  const bottom = feet - 3.9, x = -w / 2, y = bottom - h;
  const stride = calm ? 0.5 : 0.85;
  const footX = Math.min(egg * .17, h * .11);
  const flipFlop = mascotFootImage(opts.jobClass);
  // Blend the authored planting steps into the walk, keeping the feet close
  // to the small mascot even on the largest swings.
  const ch = anim?.ch;
  const attack = !calm && torso ? ch : null;
  // Moving already has a support foot. Fade the combat step out as the
  // walk takes over, and never let a shoulder gesture lift both soles.
  const weight = attack ? 1 - (gait?.move || 0) : 0;
  const frontLift = Math.min(2.6, Math.max(0, attack?.liftF || 0)) * weight;
  const backLift = frontLift > 0 ? 0 : Math.min(2, Math.max(0, attack?.liftB || 0)) * weight;
  const step = (attack?.step || 0) * weight;
  const reverse = rear && !ch?.spin;
  const ankle = feet - 2.4;
  const leftLift = reverse ? frontLift : backLift;
  const rightLift = reverse ? backLift : frontLift;
  paintFoot(ctx, -footX + walk.backX * stride - (reverse ? step : 0),
    ankle - walk.liftB * stride - leftLift, -.16 + leftLift * .12, flipFlop, shadow);
  paintFoot(ctx, footX + walk.frontX * stride + (reverse ? 0 : step),
    ankle - walk.liftF * stride - rightLift, .16 - rightLift * .12, flipFlop, shadow);
  ctx.save();
  if (torso) {
    // Only the body above the ankles leans and absorbs the impact.
    const side = reverse ? -1 : 1;
    ctx.translate(side * torso.dx, feet + torso.dy);
    ctx.rotate(side * torso.rot);
    ctx.scale(torso.sx, torso.sy);
    ctx.translate(0, -feet);
  }
  heroCarry(ctx, walk, rear);
  const still = attack && anim.weapon === 'rifle' ? 1 - Math.min(1, attack.draw || 0) : 1;
  const breath = calm ? 0 : Math.sin(time * .0032) * .35 * (1 - (gait?.move || 0)) * still;
  // Keep the painted outfit, shoulders and grips together as the knees bend.
  const sink = Math.min(1.7, Math.max(-.55, (attack?.crouch || 0) * .58)) * weight;
  ctx.translate(0, breath - walk.rise + sink);
  ctx.drawImage(shadow ? body : heroLit(body), x, y, w, h);
  if (!shadow && !rear && opts.jobClass === 'fisher') drawFisherVest(ctx, x, y, w, h, face, FISHER_PATCH);
  if (!shadow && !rear && opts.jobClass === 'civil_servant') drawCivilServantShirt(ctx, x, y, w, h, face, CIVIL_POCKET);
  if (rear) ctx.scale(-1, 1);
  const gripX = Math.min(egg * .38, h * .25), gripY = bottom - h * .37;
  // At the start of a work turn, keep the rear grip until the front comes into view.
  const hands = rear && (anim?.kind === 'skill' || anim?.ch?.mix > .01) ? null : anim;
  // Anchor the pose to the painted eyelid and keep the original smile.
  const sighting = opts.jobClass === 'sniper' && anim?.kind === 'combat' && anim.id === 'rifle';
  const scopeEye = sighting ? { x: x + 107 * scale - gripX, y: y + 97 * scale - gripY } : null;
  drawEquippedArms(ctx, { ...opts, anim: hands, scopeEye, contact, mascot: true, mascotFace: rear ? -face : face, mascotRear: rear }, gripX, gripY, -gripX, gripY);
  ctx.restore();
}
