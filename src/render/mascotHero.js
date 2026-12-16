import { CLASS_BY_ID } from '../data/classes.js';
import { NEIGHBOURHOOD_PROFESSIONS } from '../data/neighbourhoodProfessions.js';
import { drawEquippedArms } from './appearanceart.js';
import { heroLit, mascotLimbPaint } from './herolight.js';
import { heroCarry, heroWalk, smooth } from './motionkit.js';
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

// The front Sniper painting has two smiling lids. Open the near one under
// its painted arch, leaving the other closed. The whole actor is mirrored
// later, so this is also the near eye when facing left.
function drawSniperEye(ctx, x, y, scale, anim, calm) {
  const open = smooth(((anim.ch.draw || 0) - .12) / .58);
  if (!open) return;
  const blink = calm ? 0 : .72 * (anim.ch.release || 0);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha *= open;
  ctx.translate(104, 97);
  ctx.scale(1, (.24 + .76 * open) * (1 - blink));
  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.bezierCurveTo(-8, -9, 6, -10, 11, 1);
  ctx.quadraticCurveTo(1, 12, -11, 2);
  ctx.fillStyle = '#fffdf4';
  ctx.fill();
  ctx.strokeStyle = '#1a1524';
  ctx.lineWidth = 3.2;
  ctx.lineJoin = 'round';
  ctx.stroke();
  const dy = (anim.look?.elevation || 0) * 1.8;
  ctx.fillStyle = '#171628';
  ctx.beginPath(); ctx.ellipse(3, dy, 5.2, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(4.7, dy - 2.3, 1.75, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawMascotHero(ctx, body, opts, feet, face, rear = false) {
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
  const gesturing = anim?.kind === 'pose' && (ch?.raiseMain || ch?.raiseOff || ch?.bowLift);
  const attack = !calm && (anim?.kind === 'combat' || gesturing) ? ch : null;
  const planted = attack && (anim.weapon === 'pistol' || anim.weapon === 'rifle');
  const weight = attack ? 1 - (gait?.move || 0) * .65 : 0;
  const brace = Math.min(1.4, Math.max(0, attack?.crouch || 0) * .4) * weight;
  const backLift = Math.min(2.8, Math.max(0, attack?.liftB || 0)) * weight;
  const frontLift = Math.min(2.8, Math.max(0, attack?.liftF || 0)) * weight;
  // The parent canvas leans the whole actor around the soles. Level the
  // planted feet against that tilt, letting a lifted heel follow the turn.
  const tilt = (attack?.lean || 0) * weight;
  const span = footX + (planted ? 0 : brace);
  const offset = Math.min(1.7, Math.max(-1.7, tilt * span));
  const sway = attack?.bx || 0;
  const plant = (planted ? sway : Math.min(1.6, Math.max(-1.6, sway * .45))) * weight;
  const ankle = feet - 2.4;
  paintFoot(ctx, -span + walk.backX * stride - plant * (1 - backLift / 2.8),
    ankle - walk.liftB * stride - backLift + offset, -.16 - tilt + backLift * .09, flipFlop, shadow);
  paintFoot(ctx, span + walk.frontX * stride - plant * (1 - frontLift / 2.8),
    ankle - walk.liftF * stride - frontLift - offset, .16 - tilt - frontLift * .09, flipFlop, shadow);
  ctx.save();
  heroCarry(ctx, walk, rear);
  const still = planted && anim.weapon === 'rifle' ? 1 - Math.min(1, attack.draw || 0) : 1;
  const breath = calm ? 0 : Math.sin(time * .0032) * .35 * (1 - (gait?.move || 0)) * still;
  // Keep the painted outfit, shoulders and grips together as the knees bend.
  const sink = Math.min(1.7, Math.max(-.55, (attack?.crouch || 0) * .58)) * weight;
  ctx.translate(0, breath - walk.rise + sink);
  ctx.drawImage(shadow ? body : heroLit(body), x, y, w, h);
  const sighting = opts.jobClass === 'sniper' && anim?.kind === 'combat' && anim.id === 'rifle';
  if (sighting && !rear && !shadow) drawSniperEye(ctx, x, y, scale, anim, calm);
  if (!shadow && !rear && opts.jobClass === 'fisher') drawFisherVest(ctx, x, y, w, h, face, FISHER_PATCH);
  if (!shadow && !rear && opts.jobClass === 'civil_servant') drawCivilServantShirt(ctx, x, y, w, h, face, CIVIL_POCKET);
  if (rear) ctx.scale(-1, 1);
  const gripX = Math.min(egg * .38, h * .25), gripY = bottom - h * .37;
  // At the start of a work turn, keep the rear grip until the front comes into view.
  const hands = rear && (anim?.kind === 'skill' || anim?.ch?.mix > .01) ? null : anim;
  // Keep the eye and the arm in the same local frame through the crouch,
  // breathing, mirroring and the turn to the rear painting.
  const scopeEye = sighting ? { x: x + 107 * scale - gripX, y: y + 97 * scale - gripY } : null;
  drawEquippedArms(ctx, { ...opts, anim: hands, scopeEye, mascot: true, mascotFace: rear ? -face : face, mascotRear: rear }, gripX, gripY, -gripX, gripY);
  ctx.restore();
}
