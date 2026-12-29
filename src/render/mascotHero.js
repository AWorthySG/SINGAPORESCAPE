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
export function classArtRevision(classId) {
  if (CLASS_BY_ID[classId]?.style === 'melee') return 'plated-helm';
  return neighbourhoodIds.has(classId) ? 'baby-aworthling-outfits' : null;
}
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
    const revision = classArtRevision(id) || MASCOT_REVISIONS[id];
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
  const dress = opts.outfitClass || opts.jobClass;
  const egg = w - 2 * (MASCOT_SIDE_HAIR[dress] || 0) * scale;
  const bottom = feet - 3.9, x = -w / 2, y = bottom - h;
  const stride = calm ? 0.5 : 0.85;
  const footX = Math.min(egg * .17, h * .11);
  const flipFlop = mascotFootImage(opts.costume === 3 ? 'fisher' : dress);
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
  if (!shadow && !rear && dress === 'fisher') drawFisherVest(ctx, x, y, w, h, face, FISHER_PATCH);
  if (!shadow && !rear && dress === 'civil_servant') drawCivilServantShirt(ctx, x, y, w, h, face, CIVIL_POCKET);
  if (!shadow && opts.costume) costumeTrim(ctx, opts.costume, x, y, w, h, rear, face);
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

// Small stitched details on the wardrobe bodies. The pose, sleeves and
// weapon grips continue to use the real class animation.
function costumeTrim(c, id, x, y, w, h, rear, face) {
  if (!id || id === 2 || id === 4) return;
  c.save();
  c.translate(x, y);
  c.scale(w / 130, h / 236);
  c.strokeStyle = '#232332';
  c.lineJoin = 'round';
  c.lineWidth = 3;
  function patch(fill, ...coords) {
    c.beginPath();
    for (let i = 0; i < coords.length; i += 2) c.lineTo(coords[i], coords[i + 1]);
    c.closePath(); c.fillStyle = fill; c.fill(); c.stroke();
  }
  function dot(a,b,r,colour) {
    c.beginPath(); c.arc(a,b,r,0,Math.PI*2); c.fillStyle = colour; c.fill();
  }
  if (id === 1 && !rear) {
    patch('#fffcf0', 9,119, 65,139, 120,119, 116,153, 87,167, 65,144, 41,167, 12,153);
    patch('#324979', 56,136, 75,136, 71,151, 77,182, 65,196, 53,182, 60,151);
    dot(64,170,4,'#ffcf58');
  } else if (id === 3) {
    patch('#263151', 8,175, 122,175, 117,198, 95,213, 69,217, 65,208, 61,217, 37,213, 14,198);
    for (const a of [18,110]) patch('#fffbde', a,178, a+6,178, a+6,202, a,198);
  } else if (id === 5) {
    patch('#da3437', 9,135, 65,161, 121,135, 120,181, 104,208, 65,222, 27,208, 10,181);
    c.translate(65,201); c.scale(face < 0 ? -1 : 1, 1);
    c.font = 'bold 40px sans-serif'; c.textAlign = 'center';
    c.strokeText('65',0,0); c.fillStyle = '#fff5d9'; c.fillText('65',0,0);
  } else if (id === 6) {
    for (const [a,b] of [[36,172],[88,184],[52,207]]) {
      for (let i=0; i<5; i++) dot(a+Math.sin(i*1.257)*7,b+Math.cos(i*1.257)*7,5,'#ff97ac');
      dot(a,b,4,'#ffeb8c');
    }
  } else if (id === 7) {
    patch('#ce3048', 8,132, 66,151, 121,132, 120,161, 67,177, 8,161);
    for (let a=15;a<122;a+=12) dot(a,177-Math.abs(65-a)*.31,8,'#fffbe9');
    for (let a=20;a<108;a+=13) dot(a,37-Math.sin(a*.024)*19,10,'#fffbe9');
    dot(116,36,12,'#fffbe9');
  } else if (id === 8) {
    patch('#187758', 35,152, 66,144, 94,152, 91,182, 66,207, 39,184);
    for (let i=-1;i<=1;i++) {
      const a=66+i*14;
      dot(a,168+Math.abs(i)*8,10,'#b5ee58');
      dot(a+1,166+Math.abs(i)*8,3,'#1c2539');
    }
  }
  c.restore();
}
