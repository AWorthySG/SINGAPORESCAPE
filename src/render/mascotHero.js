import { CLASS_BY_ID } from '../data/classes.js';
import { drawEquippedArms } from './appearanceart.js';
import { heroLit } from './herolight.js';
import { heroCarry, heroWalk } from './motionkit.js';
import { drawCivilServantShirt, drawFisherVest } from './professionArt.js';

const images = new Map();
const CREAM = '#fff5df';
const INK = '#131d2d';
const FISHER_PATCH = { x: .215, y: .722, w: .214, h: .052 };
const CIVIL_POCKET = { cx: .807, cy: .744, w: .155, h: .048 };

/** The single-piece bodies have no limbs. Their matching portraits include hands and feet. */
export function mascotBodySrc(classId, rear = false) {
  if (!Object.hasOwn(CLASS_BY_ID, classId)) return null;
  const revision = classId === 'archer' ? '?v=shortbow-cap' : '';
  return `assets/creatures/hero/mascot/${classId}${rear ? '-back' : ''}.webp${revision}`;
}

export function loadMascotBody(classId, rear = false) {
  const src = mascotBodySrc(classId, rear);
  if (!src || typeof Image === 'undefined') return null;
  if (!images.has(src)) {
    const img = new Image();
    img.src = src;
    images.set(src, img);
  }
  return images.get(src);
}

export function mascotBodyImage(classId, rear = false) {
  const body = loadMascotBody(classId, rear);
  return body?.complete && body.naturalWidth ? body : null;
}

function paintFoot(ctx, x, y, angle, slippers) {
  ctx.fillStyle = CREAM;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.ellipse(x, y, 4.15, 1.95, angle, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (slippers) {
    ctx.strokeStyle = '#607b69';
    ctx.lineWidth = .95;
    ctx.beginPath();
    ctx.moveTo(x - 2.6, y - .45 - angle * 2.6);
    ctx.lineTo(x, y + .7);
    ctx.lineTo(x + 2.6, y - .45 + angle * 2.6);
    ctx.stroke();
  }
}

export function drawMascotHero(ctx, body, opts, feet, face, rear = false) {
  const anim = opts.anim;
  const calm = opts.calm || anim?.calm;
  const time = opts.time || 0;
  const gait = opts.gait ?? (opts.moving ? { phase: time * .007, move: 1 } : undefined);
  const walk = heroWalk(gait, calm);
  const scale = Math.min(51 / body.naturalHeight, 49 / body.naturalWidth);
  const w = body.naturalWidth * scale, h = body.naturalHeight * scale;
  const bottom = feet - 3.9, x = -w / 2, y = bottom - h;
  const stride = calm ? 0.5 : 0.85;
  const footX = Math.min(w * .17, h * .11);
  const slippers = opts.jobClass === 'fisher';
  paintFoot(ctx, -footX + walk.backX * stride, feet - 2.4 - walk.liftB * stride, -.16, slippers);
  paintFoot(ctx, footX + walk.frontX * stride, feet - 2.4 - walk.liftF * stride, .16, slippers);
  ctx.save();
  heroCarry(ctx, walk, rear);
  const breath = calm ? 0 : Math.sin(time * .0032) * .35 * (1 - (gait?.move || 0));
  ctx.translate(0, breath - walk.rise);
  ctx.drawImage(heroLit(body), x, y, w, h);
  if (!rear && opts.jobClass === 'fisher') drawFisherVest(ctx, x, y, w, h, face, FISHER_PATCH);
  if (!rear && opts.jobClass === 'civil_servant') drawCivilServantShirt(ctx, x, y, w, h, face, CIVIL_POCKET);
  if (rear) ctx.scale(-1, 1);
  const gripX = Math.min(w * .38, h * .25), gripY = bottom - h * .37;
  // At the start of a work turn, keep the rear grip until the front comes into view.
  const hands = rear && (anim?.kind === 'skill' || anim?.ch?.mix > .01) ? null : anim;
  drawEquippedArms(ctx, { ...opts, anim: hands, mascot: true, mascotFace: rear ? -face : face }, gripX, gripY, -gripX, gripY);
  ctx.restore();
}
